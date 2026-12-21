import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "@playwright/test";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

function loadDotEnv(path) {
  if (!existsSync(path)) return {};
  const out = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

const env = { ...loadDotEnv(join(ROOT, ".env")), ...process.env };

// Mật khẩu của tài khoản demo do DataSeeder tạo (profile dev + APP_SEED_ENABLED=true): APP_SEED_DEMO_PASSWORD trong .env
export const DEMO_PASSWORD = env.DEMO_PASSWORD || env.APP_SEED_DEMO_PASSWORD;
if (!DEMO_PASSWORD) throw new Error("Thiếu APP_SEED_DEMO_PASSWORD trong .env (chạy scripts/init-env) hoặc biến DEMO_PASSWORD");

/**
 * Mã OTP đăng nhập mới nhất chưa dùng của một tài khoản, đọc thẳng từ CSDL (môi trường dev không gửi email thật).
 * Mặc định qua `docker exec <DB_CONTAINER> mysql`; đặt DB_HOST (và DB_PORT) để dùng mysql client cài trên máy.
 */
export function latestLoginOtp(username) {
  if (!/^[A-Za-z0-9_.-]+$/.test(username)) throw new Error(`username không hợp lệ: ${username}`);
  const query =
    "SELECT o.code FROM otp_tokens o JOIN users u ON u.id = o.user_id " +
    `WHERE u.username = '${username}' AND o.used = 0 AND o.purpose = 'LOGIN' ORDER BY o.id DESC LIMIT 1`;
  const dbArgs = [`-u${env.MYSQL_USER || "ktpm"}`, env.MYSQL_DATABASE || "doan_ltmmt", "-N", "-B", "-e", query];
  const options = { env: { ...process.env, MYSQL_PWD: env.MYSQL_PASSWORD || "" }, stdio: ["ignore", "pipe", "pipe"] };
  const out = env.DB_HOST
    ? execFileSync("mysql", ["-h", env.DB_HOST, "-P", env.DB_PORT || "3306", ...dbArgs], options)
    : execFileSync("docker", ["exec", "-e", "MYSQL_PWD", env.DB_CONTAINER || "taskify-db", "mysql", ...dbArgs], options);
  const code = out.toString().trim();
  if (!/^\d{6}$/.test(code)) throw new Error(`Không đọc được OTP của ${username} (nhận: "${code}")`);
  return code;
}

/** Ghi lại lỗi JavaScript và vi phạm CSP của trang để kiểm tra cuối mỗi test. */
export function watchPageProblems(page) {
  const problems = [];
  page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error" && /Content Security Policy|Refused to/i.test(msg.text())) {
      problems.push(`CSP: ${msg.text()}`);
    }
  });
  return problems;
}

/** Đăng nhập qua giao diện; vai trò quản trị (ADMIN, DEPARTMENT_ADMIN, LECTURER) đi tiếp bước OTP. */
export async function login(page, username, { otp = false } = {}) {
  await page.goto("/login");
  await page.getByLabel("Tên đăng nhập / MSSV", { exact: true }).fill(username);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  if (otp) {
    const otpInput = page.getByLabel("Mã OTP (6 chữ số)", { exact: true });
    await expect(otpInput).toBeVisible();
    // Chưa nhập OTP thì chưa được vào hệ thống (P1-01)
    await expect(page).toHaveURL(/\/login/);
    await otpInput.fill(latestLoginOtp(username));
    await page.getByRole("button", { name: "Xác nhận OTP" }).click();
  }
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 20_000 });
}

/** Mở lần lượt các trang và kiểm tra không có lỗi JavaScript / CSP, không bị đá về trang đăng nhập. */
export async function visitAll(page, routes, problems) {
  for (const route of routes) {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    await expect(page, `trang ${route} không được đẩy về /login`).not.toHaveURL(/\/login/);
    await expect(page.locator("main, #root").first()).toBeVisible();
  }
  expect(problems, "không có lỗi JavaScript hay vi phạm CSP").toEqual([]);
}
