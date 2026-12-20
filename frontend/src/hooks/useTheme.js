import { useEffect, useState } from "react";
import { THEME_EVENT, applyTheme, readTheme, saveTheme } from "../theme";

/** Chế độ giao diện của người dùng hiện tại; đổi ở một chỗ (thanh trên, Hồ sơ) thì chỗ kia cập nhật theo. */
export default function useTheme(userId) {
  const [state, setState] = useState(() => ({ userId, theme: readTheme(userId) }));
  // Đổi tài khoản: đọc lựa chọn của tài khoản đó ngay trong lần render này (không qua effect)
  if (state.userId !== userId) setState({ userId, theme: readTheme(userId) });

  useEffect(() => {
    applyTheme(state.theme);
  }, [state.theme]);

  useEffect(() => {
    const on = (e) => setState((s) => ({ ...s, theme: e.detail }));
    window.addEventListener(THEME_EVENT, on);
    return () => window.removeEventListener(THEME_EVENT, on);
  }, []);

  return [state.theme, (t) => saveTheme(userId, t)];
}
