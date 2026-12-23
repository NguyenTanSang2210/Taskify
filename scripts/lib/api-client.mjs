// Trợ giúp chung cho các script kiểm thử luồng nghiệp vụ (smoke-test, flow-test): gọi API, đăng nhập kèm OTP,
// đọc mã OTP từ CSDL của stack dev và ghi kết quả từng bước.
import { execFileSync } from "node:child_process";
import { demoPassword, loadDotEnv } from "./dev-env.mjs";

export const API = process.env.API_URL || "http://localhost:8081/api";
export const DB_CONTAINER = process.env.DB_CONTAINER || "taskify-db";

const env = loadDotEnv();
const DB_USER = env.MYSQL_USER || "ktpm";
const DB_PASS = env.MYSQL_PASSWORD || "";
const DB_NAME = env.MYSQL_DATABASE || "doan_ltmmt";

export async function call(method, path, { token, body, query, form, base = API, timeoutMs = 30000 } = {}) {
  const url = new URL(base + path);
  for (const [k, v] of Object.entries(query || {})) url.searchParams.set(k, String(v));
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const res = await fetch(url, { method, headers, body: payload, signal: AbortSignal.timeout(timeoutMs) });
  const type = res.headers.get("content-type") || "";
  let data;
  if (type.includes("json")) data = await res.json().catch(() => null);
  else if (type.includes("text") || type.includes("calendar")) data = await res.text();
  else data = Buffer.from(await res.arrayBuffer());
  return { status: res.status, data, type, headers: res.headers };
}

/** Chạy một câu SQL trong container MySQL của stack dev (mật khẩu đi qua biến môi trường, không nằm trên dòng lệnh). */
export function sql(query) {
  return execFileSync("docker", ["exec", "-e", `MYSQL_PWD=${DB_PASS}`, DB_CONTAINER, "mysql", `-u${DB_USER}`, DB_NAME, "-N", "-B", "-e", query],
    { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
}

/** Chỉ nhận tên đăng nhập gồm chữ, số, dấu chấm, gạch dưới, gạch ngang trước khi ghép vào SQL. */
function safeName(value) {
  if (!/^[A-Za-z0-9._-]+$/.test(value)) throw new Error(`Tên không hợp lệ cho truy vấn: ${value}`);
  return value;
}

export function latestOtp(username, purpose = "LOGIN") {
  return sql(
    `SELECT o.code FROM otp_tokens o JOIN users u ON u.id=o.user_id ` +
    `WHERE u.username='${safeName(username)}' AND o.used=0 AND o.purpose='${safeName(purpose)}' ORDER BY o.id DESC LIMIT 1`
  );
}

export async function login(username, password = demoPassword()) {
  const r = await call("POST", "/auth/login", { body: { username, password } });
  if (r.status !== 200) throw new Error(`login ${username} → HTTP ${r.status} ${JSON.stringify(r.data)}`);
  const d = r.data;
  if (d.nextStep === "OTP") {
    const code = latestOtp(username);
    const v = await call("POST", "/auth/otp/verify", { body: { preAuthToken: d.preAuthToken, code } });
    if (v.status !== 200) throw new Error(`OTP ${username} → HTTP ${v.status} ${JSON.stringify(v.data)}`);
    return { token: v.data.token, id: v.data.userId, role: v.data.role, otpRequired: true };
  }
  if (d.nextStep !== "NONE") throw new Error(`login ${username}: bước tiếp theo chưa hỗ trợ trong script: ${d.nextStep}`);
  return { token: d.token, id: d.userId, role: d.role, otpRequired: false };
}

export function expectStatus(r, expected, what) {
  const list = Array.isArray(expected) ? expected : [expected];
  if (!list.includes(r.status)) {
    const msg = typeof r.data === "object" && r.data && !Buffer.isBuffer(r.data)
      ? r.data.message || JSON.stringify(r.data).slice(0, 200)
      : String(r.data).slice(0, 200);
    throw new Error(`${what}: HTTP ${r.status} (mong đợi ${list.join("/")}) ${msg}`);
  }
  return r.data;
}

export function assert(condition, message) {
  if (!condition) throw new Error(message);
}

/** Bộ ghi kết quả: step() chạy một bước, in ✅/❌, summary() in tổng kết và trả exit code. */
export function createRunner() {
  const results = [];
  const record = (id, name, status, detail) => {
    results.push({ id, name, status, detail });
    const icon = { OK: "✅", FAIL: "❌", SKIP: "⏭️" }[status] || "•";
    console.log(`${icon} [${id}] ${name} — ${status}: ${detail}`);
  };
  return {
    results,
    record,
    async step(id, name, fn) {
      try {
        record(id, name, "OK", (await fn()) || "");
        return true;
      } catch (e) {
        record(id, name, "FAIL", e.message);
        return false;
      }
    },
    summary() {
      const count = (s) => results.filter((r) => r.status === s).length;
      console.log(`\n${"─".repeat(70)}\nOK=${count("OK")}  FAIL=${count("FAIL")}  SKIP=${count("SKIP")}  — tổng ${results.length}`);
      return count("FAIL") > 0 ? 1 : 0;
    },
  };
}
