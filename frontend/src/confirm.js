// Hộp xác nhận toàn cục thay cho window.confirm (P5-A6): gọi được từ trang lẫn hook dữ liệu.
// <ConfirmHost /> (gắn ở main.jsx) lắng nghe sự kiện, hiển thị hộp thoại và trả kết quả qua Promise.
export const CONFIRM_EVENT = "app:confirm";

/**
 * Hỏi người dùng xác nhận một thao tác.
 * @param {{ title: string, message?: string, confirmLabel?: string, cancelLabel?: string, danger?: boolean }} options
 * @returns {Promise<boolean>} true khi người dùng bấm nút xác nhận
 */
export function confirmAction(options) {
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent(CONFIRM_EVENT, { detail: { ...options, resolve } }));
  });
}
