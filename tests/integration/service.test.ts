import { test, expect, beforeAll } from "vitest";
import { sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db, cleanup } from "../../src/server/db";
import { create, run, type Action } from "../../src/server/service";
import type { Panel } from "../../src/lib/model";
beforeAll(async () => {
  await import("../../scripts/test-db.mjs");
});
function sample() {
  return {
    title: "Aile",
    description: "",
    theme: "winter",
    organizer: "Aleyna",
    date: "",
    budget: "",
    currency: "TRY",
    names: ["Aleyna", "Mehmet", "Emre"],
    requestId: randomUUID(),
  };
}
async function fixture() {
  const input = sample(),
    ip = randomUUID();
  const { slug, cookie } = await create(input, ip);
  const act = (action: Action, key = "", body: unknown = {}) =>
    run(slug, action, key, body, ip, ip);
  const panel = (await act("panel", cookie)).data as Panel;
  return { panel, act, slug, cookie, ip, input };
}
test("çift oluşturma, gizlilik, yetki ve silme", async () => {
  const { panel, act, slug, cookie, ip, input } = await fixture();
  expect((await create(input, ip)).slug).toBe(slug);
  expect(panel.people).toHaveLength(3);
  expect(Object.keys(panel.people[0]).sort()).toEqual(["code", "done", "name"]);
  const publicView = await act("info");
  expect(JSON.stringify(publicView)).not.toMatch(
    /people|code|recipient|owner|recovery|Mehmet/,
  );
  await expect(act("panel")).rejects.toMatchObject({ status: 401 });
  await expect(act("reveal", cookie, { confirm: true })).rejects.toMatchObject({
    status: 401,
  });
  const recovered = await act("recover", "", { secret: panel.recovery });
  await expect(act("panel", recovered.cookie)).resolves.toBeTruthy();
  await act("delete", cookie, { confirm: true });
  await expect(act("info")).rejects.toMatchObject({ status: 404 });
  expect(
    await db().execute(sql`select 1 from sessions where event=${slug}`),
  ).toHaveLength(0);
});
test("yalnızca bir eşzamanlı istek sonuç alır", async () => {
  const { panel, act, cookie } = await fixture();
  const code = panel.people[0].code;
  const a = await act("login", "", { code }),
    b = await act("login", "", { code });
  expect(a.data).toEqual({ name: panel.people[0].name, done: false });
  await expect(act("reveal", a.cookie, {})).rejects.toThrow();
  await expect(act("panel", b.cookie)).rejects.toMatchObject({ status: 401 });
  const results = await Promise.allSettled(
    Array.from({ length: 12 }, (_, i) =>
      act("reveal", i % 2 ? a.cookie : b.cookie, {
        confirm: true,
        viewer: panel.people[0].name,
      }),
    ),
  );
  expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  expect(
    results.filter((r) => r.status === "rejected" && r.reason.status === 409),
  ).toHaveLength(11);
  expect((await act("guest", b.cookie)).data).toMatchObject({ done: true });
  expect(
    ((await act("panel", cookie)).data as Panel).people.filter((p) => p.done),
  ).toHaveLength(1);
  await act("delete", cookie, { confirm: true });
});
test("etkinlik izolasyonu ve katılımcı ayrımı", async () => {
  const a = await fixture(),
    b = await fixture();
  const login = await a.act("login", "", { code: a.panel.people[1].code });
  await expect(b.act("guest", login.cookie)).rejects.toMatchObject({
    status: 401,
  });
  await expect(b.act("panel", a.cookie)).rejects.toMatchObject({ status: 401 });
  await expect(
    a.act("reveal", login.cookie, { confirm: true, id: "other" }),
  ).rejects.toThrow();
  await a.act("close", a.cookie, { confirm: true });
  await expect(
    a.act("reveal", login.cookie, { confirm: true }),
  ).rejects.toMatchObject({ status: 410 });
  for (const x of [a, b]) await x.act("delete", x.cookie, { confirm: true });
});
test("paylaşılan cihazda eski sekme başka bir kişinin sonucunu açamaz", async () => {
  const { panel, act, cookie } = await fixture();
  const [first, second] = panel.people;
  const login = await act("login", "", { code: second.code });
  await expect(
    act("reveal", login.cookie, { confirm: true, viewer: first.name }),
  ).rejects.toMatchObject({ status: 403 });
  expect((await act("guest", login.cookie)).data).toEqual({
    name: second.name,
    done: false,
  });
  await act("delete", cookie, { confirm: true });
});
test("yanlış kod ve kalıcı yavaşlatma", async () => {
  const { panel, act, cookie } = await fixture();
  const code = ["1000", "1001", "1002", "1003"].find(
    (n) => !panel.people.some((p) => p.code === n),
  );
  for (let i = 0; i < 5; i++)
    await expect(act("login", "", { code })).rejects.toMatchObject({
      status: 401,
    });
  await expect(act("login", "", { code })).rejects.toMatchObject({
    status: 429,
  });
  await act("delete", cookie, { confirm: true });
});
test("süresi dolan kayıt ve temizlik", async () => {
  const { slug, act } = await fixture();
  await db().execute(
    sql`update events set expires_at=now()-interval '8 days' where slug=${slug}`,
  );
  await expect(act("info")).rejects.toMatchObject({ status: 410 });
  await cleanup();
  await expect(act("info")).rejects.toMatchObject({ status: 404 });
});
