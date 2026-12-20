import { useState } from "react";

/**
 * Ô mật khẩu có nút con mắt để hiện / ẩn chữ đang gõ. Nhận mọi thuộc tính của <input> (id, value, onChange,
 * autoComplete…); className áp cho ô nhập, phần bên phải chừa chỗ cho nút.
 */
export default function PasswordInput({ className = "", ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`${className} pr-12`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        aria-pressed={visible}
        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
      >
        <span className="material-symbols-outlined text-xl" aria-hidden="true">{visible ? "visibility_off" : "visibility"}</span>
      </button>
    </div>
  );
}

/** true khi đã gõ ô nhập lại mà không khớp mật khẩu mới. */
export const passwordsMismatch = (password, confirm) => Boolean(confirm) && password !== confirm;

/** Dòng báo lỗi ngay dưới ô "Nhập lại mật khẩu" khi hai ô khác nhau. */
export function PasswordMatchHint({ id, password, confirm }) {
  if (!passwordsMismatch(password, confirm)) return null;
  return (
    <p id={id} role="alert" className="ml-2 mt-1 flex items-center gap-1.5 text-xs font-semibold text-error">
      <span className="material-symbols-outlined text-base" aria-hidden="true">error</span>
      Mật khẩu nhập lại chưa khớp với mật khẩu mới.
    </p>
  );
}
