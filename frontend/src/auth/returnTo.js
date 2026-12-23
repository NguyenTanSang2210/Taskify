// Nhớ trang người dùng đang mở khi phải đăng nhập (mở liên kết trong email/thông báo khi chưa đăng nhập, phiên hết hạn)
// để đăng nhập xong quay lại đúng trang đó thay vì về Tổng quan. Lưu trong sessionStorage: chỉ tab hiện tại, tự mất khi đóng tab.
const KEY = "taskify.returnTo";

/** Chỉ nhận đường dẫn nội bộ ("/..."), không nhận "//host" hay "/\\host" (chuyển hướng ra ngoài) và trang đăng nhập. */
export function isSafeReturnPath(path) {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return false;
  const pathname = path.split(/[?#]/)[0];
  return pathname !== "/" && pathname !== "/login" && !pathname.startsWith("/login/");
}

export function rememberReturnTo(path) {
  if (!isSafeReturnPath(path)) return;
  try {
    sessionStorage.setItem(KEY, path);
  } catch {
    // trình duyệt chặn sessionStorage (chế độ riêng tư): bỏ qua, đăng nhập xong về Tổng quan
  }
}

/** Đường dẫn đã nhớ (rồi xóa đi), hoặc null. */
export function takeReturnTo() {
  try {
    const path = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return isSafeReturnPath(path) ? path : null;
  } catch {
    return null;
  }
}

/** Trang hiện tại của cửa sổ (đường dẫn + tham số), dùng trước khi chuyển về trang đăng nhập. */
export function rememberCurrentPage() {
  const { pathname, search, hash } = window.location;
  rememberReturnTo(`${pathname}${search}${hash}`);
}
