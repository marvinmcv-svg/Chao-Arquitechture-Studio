import { defineConfig, devices } from "@playwright/test";

const PORT = 4400;
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: `http://localhost:${PORT}`, trace: "off", screenshot: "only-on-failure", locale: "es-BO", timezoneId: "America/La_Paz" },
  webServer: { command: "node tests/server.mjs", url: `http://localhost:${PORT}/`, reuseExistingServer: true, env: { PORT: String(PORT) } },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"] } }
  ]
});
