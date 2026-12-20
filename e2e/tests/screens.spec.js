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
      // chờ hiệu ứng xuất hiện chạy xong: lúc trượt vào, phần tử tạm lệch khỏi khung làm số đo tràn ngang sai
      await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
      await page.waitForTimeout(300);
      // Tràn thật = người dùng kéo ngang được cả trang (scrollWidth có thể lớn hơn mà trang vẫn không cuộn ngang)
      const { overflow, scrollable, widest } = await page.evaluate(() => {
        const y = window.scrollY;
        window.scrollTo(10000, y);
        const sx = window.scrollX;
        window.scrollTo(0, y);
        const clipped = (el) => {
          for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
            if (getComputedStyle(a).overflowX !== "visible") return true;
          }
          return false;
        };
        const far = [];
        for (const el of document.querySelectorAll("body *")) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.right > window.innerWidth + 1 && !clipped(el)) {
            const cs = getComputedStyle(el);
            far.push({ right: Math.round(r.right), d: `${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).slice(0, 80)} pos=${cs.position} vis=${cs.visibility} op=${cs.opacity} "${(el.textContent || "").trim().slice(0, 30)}"` });
          }
        }
        far.sort((a, b) => b.right - a.right);
        // Tìm thủ phạm bằng cách ẩn thử: đi từ body xuống, ẩn từng con, con nào ẩn đi hết tràn thì đi tiếp vào nó
        const over = () => document.documentElement.scrollWidth - window.innerWidth;
        const desc = (el) => {
          const cs = getComputedStyle(el);
          return `${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).slice(0, 100)} pos=${cs.position} w=${Math.round(el.getBoundingClientRect().width)} scrollW=${el.scrollWidth} ovx=${cs.overflowX} minW=${cs.minWidth} "${(el.textContent || "").trim().slice(0, 25)}"`;
        };
        const trail = [];
        if (over() > 1) {
          let node = document.body;
          for (let depth = 0; depth < 40; depth++) {
            let found = null;
            for (const c of node.children) {
              const prev = c.style.display;
              c.style.display = "none";
              const o = over();
              c.style.display = prev;
              if (o <= 1) { found = c; break; }
            }
            if (!found) break;
            trail.push(desc(found));
            node = found;
          }
        }
        far.push(...trail.slice(-6).map((t) => ({ right: -1, d: `đường tới thủ phạm: ${t}` })));
        return { overflow: document.documentElement.scrollWidth - window.innerWidth, scrollable: sx, widest: [...far.filter((f) => f.right >= 0).slice(0, 5), ...far.filter((f) => f.right < 0)].map((f) => `right=${f.right} ${f.d}`) };
      });
      if (overflow > 1) console.log(`[ui-screens-debug] ${label} ${route} (${variant.name}): scrollWidth vượt ${overflow}px, cuộn ngang được ${scrollable}px\n    ${widest.join("\n    ")}`);
      if (scrollable > 1) {
        // phần tử thủ phạm: phần tử vượt mép phải mà phần tử cha của nó vẫn nằm trong khung (chỗ bắt đầu tràn)
        const culprits = await page.evaluate(() => {
          const out = [];
          const w = window.innerWidth + 1;
          for (const el of document.querySelectorAll("body *")) {
            const r = el.getBoundingClientRect();
            const p = el.parentElement?.getBoundingClientRect();
            if (r.width > 0 && r.right > w && p && p.right <= w) {
              const cls = String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className).slice(0, 90);
              out.push(`${el.tagName.toLowerCase()}.${cls} "${(el.textContent || "").trim().slice(0, 30)}" w=${Math.round(r.width)} right=${Math.round(r.right)}`);
            }
            if (out.length >= 4) break;
          }
          // nội dung tràn khỏi hộp có overflow visible (chữ dài không ngắt, phần tử con định vị tuyệt đối...)
          const spills = (el) => getComputedStyle(el).overflowX === "visible" && el.getBoundingClientRect().left + el.scrollWidth > w;
          for (const el of document.querySelectorAll("body *")) {
            if (!spills(el) || [...el.children].some(spills)) continue;
            const cs = getComputedStyle(el);
            out.push(`tràn từ ${el.tagName.toLowerCase()}.${String(el.className).slice(0, 90)} scrollW=${el.scrollWidth} clientW=${el.clientWidth} pos=${cs.position} "${(el.textContent || "").trim().slice(0, 40)}"`);
            if (out.length >= 8) break;
          }
          return out;
        });
        findings.push(`${label} ${route} (${variant.name}): tràn ngang ${scrollable}px\n    ${culprits.join("\n    ")}`);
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
