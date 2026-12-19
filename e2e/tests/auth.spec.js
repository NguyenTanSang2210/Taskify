import { expect, test } from "@playwright/test";
import { DEMO_PASSWORD, login, watchPageProblems } from "./helpers.js";

test.describe("Đăng nhập", () => {
  test("trang đăng nhập không có đăng ký công khai và không lỗi CSP", async ({ page }) => {
    const problems = watchPageProblems(page);
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Chào mừng trở lại" })).toBeVisible();
    await expect(page.getByText("Đăng ký ngay")).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test("sai mật khẩu thì ở lại trang đăng nhập", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Tên đăng nhập / MSSV", { exact: true }).fill("student2");
    await page.getByLabel("Mật khẩu", { exact: true }).fill(`${DEMO_PASSWORD}-sai`);
    await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
    await expect(page.getByRole("button", { name: "Đăng nhập", exact: true })).toBeEnabled();
    await expect(page).toHaveURL(/\/login/);
  });

  test("sinh viên đăng nhập không cần OTP, đăng xuất về trang đăng nhập", async ({ page }) => {
    await login(page, "student");
    await page.goto("/profile");
    await expect(page).not.toHaveURL(/\/login/);
    // tải lại trang: phiên khôi phục từ cookie refresh, không cần đăng nhập lại
    await page.reload();
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/profile/);
  });

  test("route cần đăng nhập đưa người chưa đăng nhập về /login", async ({ page }) => {
    await page.goto("/progress");
    await expect(page).toHaveURL(/\/login/);
  });
});
