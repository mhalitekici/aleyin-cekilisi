import postgres from "postgres";
import { readFile, readdir } from "node:fs/promises";
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) throw Error("DATABASE_URL eksik");
const db = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
try {
  await db.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(836571402)`;
    await tx`create table if not exists ale_migrations(file text primary key, applied_at timestamptz default now())`;
    for (const file of (await readdir("drizzle"))
      .filter((x) => x.endsWith(".sql"))
      .sort()) {
      if (
        !(await tx`select file from ale_migrations where file=${file}`).length
      ) {
        await tx.unsafe(await readFile("drizzle/" + file, "utf8")).simple();
        await tx`insert into ale_migrations(file) values(${file})`;
      }
    }
    await tx`select slug from events limit 0`;
  });
  console.log("PostgreSQL şeması hazır.");
} catch {
  console.error("PostgreSQL bağlantısı veya şema güncellemesi başarısız.");
  process.exitCode = 1;
} finally {
  await db.end();
}
