// Đọc cấu hình của môi trường dev (file .env ở thư mục gốc, do scripts/init-env tạo) cho các script kiểm thử.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export function loadDotEnv(path = join(ROOT, ".env")) {
  if (!existsSync(path)) return {};
  const out = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

/**
 * Mật khẩu của tài khoản demo do DataSeeder tạo: biến PASSWORD / DEMO_PASSWORD, hoặc APP_SEED_DEMO_PASSWORD trong .env.
 * Repo không chứa mật khẩu cố định nào nữa.
 */
export function demoPassword() {
  const env = loadDotEnv();
  const value = process.env.PASSWORD || process.env.DEMO_PASSWORD || process.env.APP_SEED_DEMO_PASSWORD || env.APP_SEED_DEMO_PASSWORD;
  if (!value) {
    console.error("Thiếu mật khẩu tài khoản demo: đặt APP_SEED_DEMO_PASSWORD trong .env (chạy scripts/init-env) hoặc biến PASSWORD.");
    process.exit(1);
  }
  return value;
}
