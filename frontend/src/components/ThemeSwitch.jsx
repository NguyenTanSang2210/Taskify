import useTheme from "../hooks/useTheme";
import { THEMES, nextTheme } from "../theme";

/** Nút trên thanh trên: bấm để đổi chế độ (theo máy → sáng → tối). */
export function ThemeCycleButton({ userId }) {
  const [theme, setTheme] = useTheme(userId);
  const cur = THEMES.find((t) => t.value === theme) || THEMES[0];
  const nxt = THEMES.find((t) => t.value === nextTheme(theme));
  return (
    <button type="button" onClick={() => setTheme(nxt.value)}
      aria-label={`Giao diện: ${cur.label}. Bấm để chuyển sang ${nxt.label}`} title={`Giao diện: ${cur.label}`}
      className="min-h-11 min-w-11 rounded-xl text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface flex items-center justify-center">
      <span className="material-symbols-outlined" aria-hidden="true">{cur.icon}</span>
    </button>
  );
}

/** Lựa chọn đầy đủ trong Hồ sơ. */
export default function ThemeSwitch({ userId }) {
  const [theme, setTheme] = useTheme(userId);
  return (
    <fieldset>
      <legend className="text-[15px] font-semibold text-on-surface mb-2">Giao diện</legend>
      <div className="inline-flex bg-surface-container p-1 rounded-xl gap-1" role="radiogroup" aria-label="Giao diện">
        {THEMES.map((t) => (
          <button key={t.value} type="button" role="radio" aria-checked={theme === t.value} onClick={() => setTheme(t.value)}
            className={`inline-flex items-center gap-2 min-h-10 px-3.5 rounded-lg text-[15px] ${theme === t.value ? "bg-card text-on-surface shadow-sm font-semibold" : "text-on-surface-variant hover:text-on-surface"}`}>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{t.icon}</span>{t.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-outline">"Theo máy" đổi sáng/tối cùng hệ điều hành. Lựa chọn được nhớ cho tài khoản này trên máy này.</p>
    </fieldset>
  );
}
