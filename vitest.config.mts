import { defineConfig } from "vitest/config";
import { resolve } from "node:path";
export default defineConfig({
  resolve: { alias: { "server-only": resolve("tests/empty.ts") } },
  test: { include: ["tests/**/*.test.ts"], testTimeout: 20000 },
});
