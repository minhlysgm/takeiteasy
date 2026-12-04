import { defineConfig, devices } from "@playwright/test";

/**
 * Smoke: bộ kiểm nhanh vào bản ĐÃ deploy — chạy bằng `npm run smoke -- <URL>`.
 * Không có webServer (không bao giờ bật server, không mặc định localhost) và không nằm trong `npm run e2e`
 * (config e2e chỉ nhặt *.spec.ts; file ở đây là *.smoke.ts).
 */
const baseURL = process.env.SMOKE_URL;
if (!baseURL) {
  throw new Error("Thiếu SMOKE_URL — chạy bằng: npm run smoke -- <URL bản deploy>");
}

export default defineConfig({
  testDir: "./e2e/smoke",
  testMatch: /\.smoke\.ts$/,
  fullyParallel: true,
  retries: 1,
  timeout: 30_000,
  reporter: "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /mobile\.smoke\.ts/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      testMatch: /mobile\.smoke\.ts/,
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
    },
  ],
});
