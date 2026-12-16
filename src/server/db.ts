import "server-only";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { sql } from "drizzle-orm";
let connection: ReturnType<typeof drizzle>;
export function db() {
  if (!process.env.DATABASE_URL) throw Error("DATABASE_URL eksik");
  return (connection ??= drizzle(
    postgres(process.env.DATABASE_URL, {
      prepare: false,
      max: 3,
      idle_timeout: 12,
      connect_timeout: 10,
    }),
  ));
}
export type Tx = Parameters<
  Parameters<ReturnType<typeof db>["transaction"]>[0]
>[0];
export function cleanup() {
  return db().transaction(async (tx) => {
    await tx.execute(sql`delete from limits where expires_at<=now()`);
    await tx.execute(sql`delete from sessions where expires_at<=now()`);
    await tx.execute(
      sql`delete from events where expires_at<=now()-interval '7 days'`,
    );
  });
}
