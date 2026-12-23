#!/usr/bin/env node
/**
 * Tải phông chữ về repo để giao diện không phụ thuộc Google Fonts lúc chạy (nhanh hơn, không lộ người dùng cho bên thứ
 * ba, chạy được trong mạng nội bộ, CSP chặt hơn):
 *  - Be Vietnam Pro 400/500/600/700 (bộ ký tự vietnamese, latin, latin-ext) — giấy phép SIL OFL 1.1
 *  - Material Symbols Outlined CHỈ gồm các biểu tượng giao diện đang dùng (vài chục KB thay vì ~1,1 MB) — Apache 2.0
 *
 * Chạy lại khi dùng biểu tượng mới (test `fonts.test.js` của frontend báo biểu tượng nào còn thiếu):
 *   node scripts/sync-fonts.mjs
 * Tùy chọn: --refresh-names  tải lại danh sách tên biểu tượng của Material Symbols (khi Google thêm biểu tượng mới)
 *
 * Kết quả: frontend/src/assets/fonts/ (fonts.css + *.woff2 + material-symbols-icons.txt), Vite gắn mã băm khi build.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib/dev-env.mjs";
import { iconNamesUsed, loadIconNames } from "../frontend/scripts/icon-names.mjs";

const OUT = join(ROOT, "frontend", "src", "assets", "fonts");
const NAMES_FILE = join(OUT, "material-symbols-names.txt");
const ICONS_FILE = join(OUT, "material-symbols-icons.txt");
const CODEPOINTS_URL = "https://raw.githubusercontent.com/google/material-design-icons/master/variablefont/"
  + "MaterialSymbolsOutlined%5BFILL%2CGRAD%2Copsz%2Cwght%5D.codepoints";
// Google chỉ trả woff2 cho trình duyệt hiện đại
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const KEEP_SUBSETS = new Set(["vietnamese", "latin-ext", "latin"]);

async function get(url, as = "text") {
  const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return as === "text" ? res.text() : Buffer.from(await res.arrayBuffer());
}

/** Tách các khối @font-face kèm chú thích bộ ký tự (Google ghi "/* vietnamese *\/" trước mỗi khối). */
function fontFaces(css) {
  const out = [];
  const re = /(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const url = m[2].match(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/)?.[1];
    out.push({ subset: m[1] || null, body: m[2], url, weight: m[2].match(/font-weight:\s*([\d ]+);/)?.[1]?.trim() });
  }
  return out;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  if (process.argv.includes("--refresh-names")) {
    const text = await get(CODEPOINTS_URL);
    const names = [...new Set(text.split(/\r?\n/).map((l) => l.split(" ")[0]).filter(Boolean))].sort();
    writeFileSync(NAMES_FILE, names.join("\n") + "\n");
    console.log(`✓ ${names.length} tên biểu tượng Material Symbols`);
  }
  const allNames = loadIconNames(NAMES_FILE);
  const icons = iconNamesUsed(join(ROOT, "frontend", "src"), allNames);

  for (const f of readdirSync(OUT)) if (f.endsWith(".woff2")) rmSync(join(OUT, f));
  const blocks = ["/* Tạo bởi scripts/sync-fonts.mjs — không sửa tay. Chạy lại script khi thêm biểu tượng mới. */"];

  // Be Vietnam Pro
  const textCss = await get("https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap");
  let textBytes = 0;
  for (const face of fontFaces(textCss)) {
    if (!face.url || !KEEP_SUBSETS.has(face.subset)) continue;
    const file = `be-vietnam-pro-${face.weight}-${face.subset}.woff2`;
    const data = await get(face.url, "bin");
    textBytes += data.length;
    writeFileSync(join(OUT, file), data);
    blocks.push(`/* ${face.subset} */\n@font-face {${face.body.replace(face.url, `./${file}`)}}`);
  }

  // Material Symbols: chỉ các biểu tượng đang dùng; độ đậm 400, FILL 0..1 (Toaster, InlineNotice dùng FILL 1)
  const iconCss = await get("https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@400,0..1"
    + `&icon_names=${icons.join(",")}&display=block`);
  const [iconFace] = fontFaces(iconCss);
  if (!iconFace?.url) throw new Error("Không đọc được phông biểu tượng từ Google Fonts");
  const iconData = await get(iconFace.url, "bin");
  writeFileSync(join(OUT, "material-symbols-outlined.woff2"), iconData);
  blocks.push(`@font-face {${iconFace.body.replace(iconFace.url, "./material-symbols-outlined.woff2")}}`);
  const iconClass = iconCss.match(/\.material-symbols-outlined\s*\{[^}]*\}/)?.[0];
  // đặt trong @layer base để lớp tiện ích của Tailwind (text-sm, text-[16px]...) chỉnh được cỡ biểu tượng;
  // CSS ngoài layer luôn thắng mọi layer nên trước đây mọi biểu tượng đều 24px bất kể lớp cỡ chữ
  if (iconClass) blocks.push(`@layer base {\n  ${iconClass.replace(/\n/g, "\n  ")}\n}`);

  writeFileSync(join(OUT, "fonts.css"), blocks.join("\n\n").replace(/\n\s*\n\s*}/g, "\n}") + "\n");
  writeFileSync(ICONS_FILE, icons.join("\n") + "\n");
  console.log(`✓ Be Vietnam Pro: ${(textBytes / 1024).toFixed(0)} KB (${blocks.length - 3} tệp)`);
  console.log(`✓ Material Symbols: ${icons.length} biểu tượng, ${(iconData.length / 1024).toFixed(1)} KB`);
  console.log(`  → ${OUT}`);
  // kiểm tra lại: tệp vừa ghi đọc được
  readFileSync(join(OUT, "fonts.css"), "utf8");
}

main().catch((e) => {
  console.error(`✗ ${e.message}`);
  process.exit(1);
});
