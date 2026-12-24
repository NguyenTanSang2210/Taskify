// @vitest-environment node
// Phông biểu tượng là bản rút gọn (chỉ các biểu tượng đang dùng). Dùng biểu tượng mới mà chưa chạy lại
// scripts/sync-fonts.mjs thì trên giao diện sẽ hiện chữ (vd. "upload_file") thay cho hình: test này chặn trước.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { iconNamesUsed, loadIconNames } from "../../../scripts/icon-names.mjs";

const here = dirname(fileURLToPath(import.meta.url));

describe("phông biểu tượng rút gọn", () => {
  it("chứa mọi biểu tượng giao diện đang dùng", () => {
    const used = iconNamesUsed(join(here, "..", ".."), loadIconNames(join(here, "material-symbols-names.txt")));
    const included = loadIconNames(join(here, "material-symbols-icons.txt"));
    const missing = used.filter((n) => !included.has(n));
    expect(missing, `Thiếu biểu tượng trong phông — chạy: node scripts/sync-fonts.mjs (${missing.join(", ")})`).toEqual([]);
  });

  it("không gọi Google Fonts lúc chạy", () => {
    const html = readFileSync(join(here, "..", "..", "..", "index.html"), "utf8");
    expect(html).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/);
    expect(readFileSync(join(here, "fonts.css"), "utf8")).not.toMatch(/https?:\/\//);
  });
});
