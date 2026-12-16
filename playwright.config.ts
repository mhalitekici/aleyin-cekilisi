import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 110000,
  workers: 1,
  expect: { timeout: 10000 },
  use: { baseURL: "http://127.0.0.1:3417", trace: "off" },
  webServer: {
    command: "node scripts/test-db.mjs --serve",
    url: "http://127.0.0.1:3417",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        viewport: { width: 1440, height: 900 },
        launchOptions: { args: ["--enable-unsafe-swiftshader"] },
      },
    },
    {
      name: "webkit",
      use: {
        browserName: "webkit",
        viewport: { width: 390, height: 844 },
        isMobile: true,
        reducedMotion: "reduce",
      },
    },
  ],
});
