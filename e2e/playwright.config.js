// E2E Taskify: chạy trên stack đang chạy (docker compose, profile dev, APP_SEED_ENABLED=true).
//   cd e2e && npm ci && npx playwright install chromium && npm test
// Biến môi trường: WEB_URL (mặc định http://localhost:5175), DB_CONTAINER / DB_HOST (đọc OTP, xem tests/helpers.js)
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  // Các vai trò quản trị cần OTP: chạy tuần tự để OTP mới nhất trong DB đúng là của lần đăng nhập vừa rồi
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: process.env.WEB_URL || "http://localhost:5175",
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
