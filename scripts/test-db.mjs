import { existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = new URL(process.env.TEST_DATABASE_URL || "about:blank");
if (
  process.env.GITHUB_ACTIONS === "true" &&
  process.env.ALE_CI_POSTGRES === "enabled"
) {
  url.href = "postgres:" + "//127.0.0.1:5432/ale_test";
  url.username = "ale";
  url.password = "ci-local";
}
if (
  !["localhost", "127.0.0.1"].includes(url.hostname) ||
  url.pathname !== "/ale_test"
)
  throw Error("Yerel ale_test gerekli");
process.env.DATABASE_URL = url.href;
delete process.env.DATABASE_URL_UNPOOLED;
for (const name of ["AUTH_KEY", "CODE_KEY", "BOX_KEY", "CRON_SECRET"])
  process.env[name] = randomBytes(32).toString("hex");
await import("./migrate.mjs");
if (process.argv.includes("--serve")) {
  const { spawn } = await import("node:child_process");
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3417",
    ],
    { stdio: "inherit" },
  );
  child.on("exit", (code) => process.exit(code ?? 1));
}
