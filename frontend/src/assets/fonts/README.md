# Phông chữ đóng gói cùng Taskify

Tạo bằng `node scripts/sync-fonts.mjs` (không sửa tay các tệp `.woff2`, `fonts.css`, `material-symbols-icons.txt`).

| Phông | Tệp | Giấy phép |
| --- | --- | --- |
| Be Vietnam Pro 400/500/600/700 (vietnamese, latin, latin-ext) | `be-vietnam-pro-*.woff2` | SIL Open Font License 1.1 — `OFL-BeVietnamPro.txt` |
| Material Symbols Outlined (rút gọn: chỉ biểu tượng đang dùng) | `material-symbols-outlined.woff2` | Apache License 2.0 — https://github.com/google/material-design-icons/blob/master/LICENSE |

- `material-symbols-names.txt`: toàn bộ tên biểu tượng của Material Symbols (để nhận ra chuỗi nào trong mã là tên biểu tượng).
- `material-symbols-icons.txt`: các biểu tượng có trong phông rút gọn. Test `fonts.test.js` báo lỗi khi mã dùng biểu tượng chưa có —
  khi đó chạy lại `node scripts/sync-fonts.mjs` (cần mạng) rồi commit các tệp thay đổi.
