// Tìm tên biểu tượng Material Symbols mà giao diện dùng: mọi chuỗi chữ thường dạng "ten_bieu_tuong" trong mã nguồn
// (thuộc tính icon="...", chuỗi trong biểu thức, chữ trong thẻ <span>) mà trùng tên một biểu tượng thật.
// Dùng chung cho scripts/sync-fonts.mjs (tạo phông rút gọn) và test fonts.test.js (báo biểu tượng còn thiếu).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

export function loadIconNames(file) {
  return new Set(readFileSync(file, "utf8").split(/\r?\n/).map((s) => s.trim()).filter(Boolean));
}

function sourceFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...sourceFiles(p));
    else if (/\.(jsx?|tsx?)$/.test(name) && !/\.test\./.test(name)) out.push(p);
  }
  return out;
}

const PATTERNS = [/["'`]([a-z0-9_]{2,60})["'`]/g, />\s*([a-z0-9_]{2,60})\s*</g];

/** Tên biểu tượng dùng trong thư mục mã nguồn, đã sắp xếp. */
export function iconNamesUsed(srcDir, allNames) {
  const used = new Set();
  for (const file of sourceFiles(srcDir)) {
    const text = readFileSync(file, "utf8");
    for (const re of PATTERNS) {
      for (const m of text.matchAll(re)) if (allNames.has(m[1])) used.add(m[1]);
    }
  }
  return [...used].sort();
}
