import { expect, test } from "@playwright/test";
import { login, visitAll, watchPageProblems } from "./helpers.js";

// Mỗi vai trò đăng nhập qua giao diện rồi mở các trang chính của mình
test.describe("Trang chính theo vai trò", () => {
  test("sinh viên", async ({ page }) => {
    const problems = watchPageProblems(page);
    await login(page, "student");
    await visitAll(page, ["/", "/topics", "/my-team", "/my-registrations", "/progress", "/calendar", "/discussion", "/notifications", "/profile"], problems);
  });

  test("giảng viên (OTP)", async ({ page }) => {
    const problems = watchPageProblems(page);
    await login(page, "lecturer", { otp: true });
    await visitAll(page, ["/dashboard", "/lecturer-topics", "/lecturer", "/lecturer-progress", "/calendar", "/notifications"], problems);
  });

  test("quản trị khoa (OTP)", async ({ page }) => {
    const problems = watchPageProblems(page);
    await login(page, "deptadmin", { otp: true });
    await visitAll(page, ["/dashboard", "/department-admin", "/notifications"], problems);
  });

  test("admin (OTP)", async ({ page }) => {
    const problems = watchPageProblems(page);
    await login(page, "admin", { otp: true });
    await visitAll(page, ["/dashboard", "/admin", "/admin/roles", "/admin/audit"], problems);
  });

  test("sinh viên không vào được trang của admin", async ({ page }) => {
    await login(page, "student");
    await page.goto("/admin/audit");
    await page.waitForLoadState("networkidle");
    await expect(page).not.toHaveURL(/\/admin\/audit/);
  });
});
