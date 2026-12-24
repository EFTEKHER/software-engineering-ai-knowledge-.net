import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI, // a forgotten test.only must not hide the others
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["blob"], ["github"]] : [["list"], ["html", { open: "never" }], ["json", { outputFile: "results.json" }]],
  use: { baseURL: "http://localhost:5000", trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "computer", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: { command: "npx http-server ../cashdesk -p 5000 -c-1", url: "http://localhost:5000", reuseExistingServer: true },
});
