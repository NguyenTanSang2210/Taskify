// P5-A7 — chế độ giao diện: "system" (theo hệ điều hành), "light", "dark".
// Lưu theo tài khoản trên máy này (taskify.theme.<userId>); trước khi đăng nhập dùng lựa chọn gần nhất.
export const THEMES = [
  { value: "system", label: "Theo máy", icon: "contrast" },
  { value: "light", label: "Sáng", icon: "light_mode" },
  { value: "dark", label: "Tối", icon: "dark_mode" },
];
export const THEME_EVENT = "app:theme";
const LAST_KEY = "taskify.theme.last";
const keyFor = (userId) => (userId ? `taskify.theme.${userId}` : LAST_KEY);

const valid = (v) => THEMES.some((t) => t.value === v);

export function readTheme(userId) {
  try {
    const v = localStorage.getItem(keyFor(userId)) ?? localStorage.getItem(LAST_KEY);
    return valid(v) ? v : "system";
  } catch {
    return "system";
  }
}

/** Gắn data-theme lên <html>: "system" thì bỏ thuộc tính để CSS theo prefers-color-scheme. */
export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === "light" || theme === "dark") root.setAttribute("data-theme", theme);
  else root.removeAttribute("data-theme");
}

export function saveTheme(userId, theme) {
  if (!valid(theme)) return;
  try {
    localStorage.setItem(keyFor(userId), theme);
    localStorage.setItem(LAST_KEY, theme);
  } catch { /* trình duyệt chặn localStorage: chỉ áp dụng trong phiên */ }
  applyTheme(theme);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
}

/** Chế độ kế tiếp khi bấm nút trên thanh trên: theo máy → sáng → tối → theo máy. */
export const nextTheme = (theme) => THEMES[(THEMES.findIndex((t) => t.value === theme) + 1) % THEMES.length].value;
