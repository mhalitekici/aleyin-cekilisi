import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { slugPattern } from "@/lib/model";
import { actions, create, Problem, run } from "@/server/service";
import { token } from "@/server/crypto";
const reply = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
async function read(req: NextRequest) {
  const reader = req.body?.getReader();
  if (!reader) throw new SyntaxError();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 16384) {
      await reader.cancel();
      throw new SyntaxError();
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
export async function POST(
  req: NextRequest,
  ctx: RouteContext<"/api/events/[...path]">,
) {
  try {
    const origin = req.headers.get("origin");
    const secure =
      process.env.VERCEL === "1" || req.nextUrl.protocol === "https:";
    if (
      !origin ||
      origin !== (secure ? "https://" : "http://") + req.headers.get("host") ||
      req.headers.get("content-type")?.split(";")[0] !== "application/json"
    )
      return reply({ error: "İstek doğrulanamadı." }, 403);
    const { path } = await ctx.params;
    const body = await read(req);
    const ip = process.env.VERCEL
      ? (
          req.headers.get("x-vercel-forwarded-for") ||
          req.headers.get("x-forwarded-for") ||
          "unknown"
        )
          .split(",")[0]
          .trim()
      : "local";
    const opts = {
      httpOnly: true,
      secure,
      sameSite: "lax" as const,
      path: "/",
    };
    if (path.length === 1 && path[0] === "create") {
      const { slug, cookie } = await create(body, ip);
      const res = reply({ slug });
      res.cookies.set("owner_" + slug, cookie, { ...opts, maxAge: 2592000 });
      return res;
    }
    const [slug, cmd] = path;
    if (path.length !== 2 || !slugPattern.test(slug)) throw new SyntaxError();
    const action = actions.parse(cmd);
    const owner = ["recover", "panel", "close", "delete"].includes(action);
    const key = (owner ? "owner_" : "guest_") + slug;
    const client = req.cookies.get("client")?.value || token();
    const result = await run(
      slug,
      action,
      req.cookies.get(key)?.value || "",
      body,
      ip,
      client,
    );
    const res = reply(result.data);
    if (action === "info")
      res.cookies.set("client", client, { ...opts, maxAge: 86400 });
    if ("cookie" in result && result.cookie)
      res.cookies.set(key, result.cookie, {
        ...opts,
        maxAge: owner ? 2592000 : 7200,
      });
    return res;
  } catch (e) {
    if (e instanceof Problem) return reply({ error: e.message }, e.status);
    if (e instanceof ZodError || e instanceof SyntaxError)
      return reply({ error: "Bilgileri kontrol edip tekrar dene." }, 400);
    return reply(
      { error: "Şu an bağlantı kuramadık. Biraz sonra tekrar dene." },
      503,
    );
  }
}
