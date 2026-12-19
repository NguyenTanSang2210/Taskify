import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "@playwright/test";
import { login } from "./helpers.js";

// Chụp các màn chính theo vai trò ở 3 kiểu: máy tính sáng, máy tính tối, điện thoại (390×844) — để soát giao diện
// bằng mắt. Ảnh và báo cáo tràn ngang nằm trong e2e/screens/ (CI tải lên thành artifact "ui-screens").
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "screens");
const VARIANTS = [
  { name: "sang", viewport: { width: 1440, height: 900 }, colorScheme: "light" },
  { name: "toi", viewport: { width: 1440, height: 900 }, colorScheme: "dark" },
  { name: "dienthoai", viewport: { width: 390, height: 844 }, colorScheme: "light" },
];
const findings = [];

async function capture(page, label, routes) {
  for (const variant of VARIANTS) {
    await page.setViewportSize(variant.viewport);
    await page.emulateMedia({ colorScheme: variant.colorScheme });
    for (const route of routes) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 1) {
        // phần tử thủ phạm: phần tử sâu nhất vượt mép phải mà phần tử cha không có thanh cuộn ngang riêng
        const culprits = await page.evaluate(() => {
          const out = [];
          const scrolls = (el) => {
            for (let p = el.parentElement; p; p = p.parentElement) {
              const ox = getComputedStyle(p).overflowX;
              if (ox === "auto" || ox === "scroll" || ox === "hidden") return true;
            }
            return false;
          };
          for (const el of document.querySelectorAll("body *")) {
            const r = el.getBoundingClientRect();
            if (r.right > window.innerWidth + 1 && r.width > 0 && !scrolls(el) && ![...el.children].some((c) => c.getBoundingClientRect().right > window.innerWidth + 1)) {
              out.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 80)} "${(el.textContent || "").trim().slice(0, 30)}" right=${Math.round(r.right)}`);
            }
            if (out.length >= 3) break;
          }
          return out;
        });
        findings.push(`${label} ${route} (${variant.name}): tràn ngang ${overflow}px\n    ${culprits.join("\n    ")}`);
      }
      const slug = route === "/" ? "home" : route.replace(/^\//, "").replace(/\//g, "-");
      await page.screenshot({ path: join(OUT, `${label}-${slug}-${variant.name}.png`), fullPage: true });
    }
  }
}

test.describe("Ảnh chụp giao diện", () => {
  test.describe.configure({ timeout: 240_000 });
  test.beforeAll(() => mkdirSync(OUT, { recursive: true }));
  test.afterAll(() => {
    const report = findings.length ? findings.join("\n") + "\n" : "Không trang nào tràn ngang.\n";
    writeFileSync(join(OUT, "report.txt"), report);
    console.log(`[ui-screens] ${report}`);
  });

  test("đăng nhập", async ({ page }) => {
    await capture(page, "chung", ["/login"]);
  });

  test("sinh viên", async ({ page }) => {
    await login(page, "student");
    await capture(page, "sinhvien", ["/dashboard", "/topics", "/progress", "/project-space", "/my-team", "/my-registrations", "/profile"]);
  });

  test("giảng viên", async ({ page }) => {
    await login(page, "lecturer", { otp: true });
    await capture(page, "giangvien", ["/dashboard", "/project-space", "/lecturer", "/lecturer-progress", "/lecturer-topics"]);
  });

  test("quản trị khoa", async ({ page }) => {
    await login(page, "deptadmin", { otp: true });
    await capture(page, "quantrikhoa", ["/dashboard", "/department-admin"]);
  });

  test("admin", async ({ page }) => {
    await login(page, "admin", { otp: true });
    await capture(page, "admin", ["/dashboard", "/admin", "/admin/audit"]);
  });
});
