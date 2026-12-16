import "server-only";
import { sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db, type Tx } from "./db";
import { createSchema, normal, type EventInfo, type Panel } from "../lib/model";
import {
  codes,
  digest,
  mac,
  open,
  pair,
  recovery,
  seal,
  token,
} from "./crypto";
export class Problem extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const denied = () =>
  new Problem(
    401,
    "Bu sayfayı açmak için özel bağlantını veya kişisel kodunu kullan.",
  );
const invalid = () =>
  new Problem(401, "Girdiğin kod doğrulanamadı. Lütfen tekrar kontrol et.");
const slow = () =>
  new Problem(
    429,
    "Çok fazla deneme yaptın. Biraz sonra tekrar deneyebilirsin.",
  );
const used = () =>
  new Problem(409, "Bu çekilişteki sonucunu daha önce görüntüledin.");
const publicFields = sql`slug,title,organizer,description,theme,coalesce(event_date::text,'') as date,coalesce(budget::text,'') as budget,currency,closed,expires_at<=now() as expired`;
async function info(tx: Tx, slug: string, exclusive: boolean) {
  const [event] = await tx.execute<EventInfo>(
    sql`select ${publicFields} from events where slug=${slug} ${exclusive ? sql`for update` : sql`for share`}`,
  );
  if (!event)
    throw new Problem(404, "Bu çekiliş bulunamadı. Bağlantıyı kontrol et.");
  return event;
}
export function active(e: Pick<EventInfo, "expired" | "closed">) {
  if (e.expired)
    throw new Problem(410, "Bu çekilişin katılım süresi sona erdi.");
  if (e.closed)
    throw new Problem(410, "Bu çekiliş organizatör tarafından kapatıldı.");
}
async function session(tx: Tx, slug: string, id: string | null) {
  const raw = token();
  await tx.execute(
    sql`insert into sessions(token,event,participant,expires_at) values(${mac("session:" + raw)},${slug},${id},now()+interval '1 second' * ${id ? 7200 : 2592000}::int)`,
  );
  return raw;
}
async function authorize(tx: Tx, slug: string, cookie: string, owner: boolean) {
  const [row] = await tx.execute<{ participant: string | null }>(
    sql`select participant from sessions where event=${slug} and token=${mac("session:" + cookie)} and expires_at>now() and (participant is null)=${owner}`,
  );
  if (!row) throw denied();
  return row.participant;
}
type Bucket = [string, number, number];
// Lock in a stable order. Blocked requests never extend a penalty.
async function gates(tx: Tx, buckets: Bucket[]) {
  const entries: { key: string; cap: number; hits: number }[] = [];
  for (const [scope, cap, minutes] of buckets) {
    const key = mac("limit:" + scope);
    const [row] = await tx.execute<{ hits: number; blocked: boolean }>(sql`
 insert into limits(key,hits,expires_at) values(${key},0,now()+make_interval(mins=>${minutes}::int))
 on conflict(key) do update set hits=case when limits.expires_at<=now() then 0 else limits.hits end,
 expires_at=case when limits.expires_at<=now() then excluded.expires_at else limits.expires_at end
 returning hits, blocked_until>now() and hits>0 as blocked`);
    if (row.blocked) throw slow();
    entries.push({ key, cap, hits: row.hits });
  }
  return async () => {
    for (const { key, cap, hits } of entries) {
      const seconds =
        hits + 1 < cap
          ? 0
          : Math.min(120, 5 * 2 ** Math.min(5, hits + 1 - cap));
      await tx.execute(
        sql`update limits set hits=hits+1,blocked_until=now()+make_interval(secs=>${seconds}::int) where key=${key}`,
      );
    }
  };
}
export async function create(input: unknown, ip: string) {
  const f = createSchema.parse(input);
  const request = mac("create:" + f.requestId);
  return db().transaction(async (tx) => {
    const charge = await gates(tx, [["create:" + ip, 12, 60]]);
    let slug = token().slice(0, 16);
    const inserted =
      await tx.execute(sql`insert into events(slug,request_key,owner_hash,title,organizer,description,theme,event_date,budget,currency)
 values(${slug},${request},${mac("recover:" + recovery(slug))},${f.title},${f.organizer},${f.description},${f.theme},${f.date || null},${f.budget || null},${f.currency}) on conflict(request_key) do nothing returning slug`);
    if (inserted.length) {
      await charge();
      const ids = f.names.map(() => randomUUID()),
        numbers = codes(ids.length),
        targets = pair(ids.length);
      const people = ids.map(
        (id, i) =>
          sql`(${slug},${id},${f.names[i]},${normal(f.names[i])},${digest(slug, numbers[i])},${seal(numbers[i], slug + id)})`,
      );
      const rows = ids.map((id, i) => sql`(${slug},${id},${ids[targets[i]]})`);
      await tx.execute(
        sql`insert into participants(event,id,name,normalized,digest,ciphertext) values ${sql.join(people, sql`,`)}`,
      );
      await tx.execute(
        sql`insert into assignments(event,giver,recipient) values ${sql.join(rows, sql`,`)}`,
      );
    } else {
      const [existing] = await tx.execute<{ slug: string }>(
        sql`select slug from events where request_key=${request}`,
      );
      slug = existing.slug;
    }
    return { slug, cookie: await session(tx, slug, null) };
  });
}
export const actions = z.enum([
  "info",
  "login",
  "guest",
  "reveal",
  "finish",
  "recover",
  "panel",
  "close",
  "delete",
]);
export type Action = z.infer<typeof actions>;
export async function run(
  slug: string,
  action: Action,
  cookie: string,
  body: unknown,
  ip: string,
  browser: string,
) {
  const result = await db().transaction(async (tx) => {
    const event = await info(
      tx,
      slug,
      action === "delete" || action === "close",
    );
    if (action === "info") {
      active(event);
      return { data: event };
    }
    if (action === "recover" || action === "login") {
      const isLogin = action === "login";
      if (isLogin) active(event);
      const chargeLogin = await gates(tx, [["access:" + ip, 100, 15]]);
      const fail = await gates(tx, [
        ["ip:" + ip, 18, 15],
        ["device:" + browser, 5, 15],
        ["pair:" + ip + ":" + slug, 6, 15],
        ["event:" + slug, 25, 5],
      ]);
      await chargeLogin();
      if (!isLogin) {
        const { secret } = z
          .strictObject({ secret: z.string().regex(/^[0-9a-f]{64}$/) })
          .parse(body);
        const rows = await tx.execute(
          sql`select 1 from events where slug=${slug} and owner_hash=${mac("recover:" + secret)}`,
        );
        if (!rows.length) {
          await fail();
          return null;
        }
        return { cookie: await session(tx, slug, null), data: { ok: true } };
      }
      const { code } = z
        .strictObject({ code: z.string().regex(/^\d{4}$/) })
        .parse(body);
      const [p] = await tx.execute<{ id: string; name: string; done: boolean }>(
        sql`select id,name,revealed_at is not null as done from participants where event=${slug} and digest=${digest(slug, code)}`,
      );
      if (!p) {
        await fail();
        return null;
      }
      return {
        cookie: await session(tx, slug, p.id),
        data: { name: p.name, done: p.done },
      };
    }
    const owner = ["panel", "close", "delete"].includes(action);
    const id = await authorize(tx, slug, cookie, owner);
    if (owner) {
      if (action === "panel") {
        const people = await tx.execute<{
          id: string;
          name: string;
          ciphertext: string;
          done: boolean;
        }>(
          sql`select id,name,ciphertext,revealed_at is not null as done from participants where event=${slug} order by name`,
        );
        const [row] = await tx.execute<{ expires: string }>(
          sql`select expires_at::text as expires from events where slug=${slug}`,
        );
        const data: Panel = {
          ...event,
          expires: row.expires,
          recovery: recovery(slug),
          people: people.map((p) => ({
            name: p.name,
            code: open(p.ciphertext, slug + p.id),
            done: p.done,
          })),
        };
        return { data };
      }
      z.strictObject({ confirm: z.literal(true) }).parse(body);
      if (action === "close")
        await tx.execute(sql`update events set closed=true where slug=${slug}`);
      else await tx.execute(sql`delete from events where slug=${slug}`);
      return { data: { ok: true } };
    }
    active(event);
    if (action === "guest") {
      const [guest] = await tx.execute(
        sql`select name,revealed_at is not null as done from participants where event=${slug} and id=${id}`,
      );
      return { data: guest };
    }
    const { viewer } = z
      .strictObject({
        confirm: z.literal(true),
        viewer: z.string().min(1).max(60),
      })
      .parse(body);
    // Another tab on a shared device can replace the participant cookie.
    // The session alone determines the id. The display name can only veto an action.
    const sameGuest = await tx.execute(
      sql`select 1 from participants where event=${slug} and id=${id} and name=${viewer}`,
    );
    if (!sameGuest.length)
      throw new Problem(
        403,
        "Oturum başka bir sekmede değişti. Sayfayı yenileyip adını kontrol et.",
      );
    if (action === "finish") {
      await tx.execute(
        sql`update participants set completed_at=now() where event=${slug} and id=${id} and revealed_at is not null and completed_at is null`,
      );
      return { data: { ok: true } };
    }
    if (action !== "reveal") throw denied();
    const [only] = await tx.execute<{ recipient: string }>(sql`
 update participants as p set revealed_at=clock_timestamp()
 from assignments a join participants r on r.event=a.event and r.id=a.recipient
 where p.event=${slug} and p.id=${id} and p.revealed_at is null
 and a.event=p.event and a.giver=p.id
 and exists(select 1 from events where slug=p.event and not closed and expires_at>clock_timestamp())
 returning r.name as recipient`);
    if (!only) throw used();
    return { data: { recipient: only.recipient } };
  });
  if (!result) throw invalid();
  return result;
}
