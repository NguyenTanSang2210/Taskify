// P5-A1 — nút dùng chung của hệ "Sổ đồ án". Mỗi màn chỉ một nút variant="primary" (việc nên làm tiếp theo).
const VARIANT = {
  primary: "bg-primary text-on-primary hover:brightness-110",
  secondary: "bg-card text-on-surface border border-outline-variant hover:bg-surface-container",
  danger: "bg-card text-error border border-error/40 hover:bg-error-container",
  ghost: "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
};
const SIZE = {
  md: "min-h-11 px-4 text-[15px]",
  sm: "min-h-9 px-3 text-[13px]",
};

/**
 * @param {{ variant?: "primary"|"secondary"|"danger"|"ghost", size?: "md"|"sm", icon?: string, loading?: boolean }} props
 * Khi `loading`, nút bị khóa và hiện vòng xoay; nhãn giữ nguyên để người dùng biết việc đang chạy.
 */
export default function Button({ variant = "secondary", size = "md", icon, loading = false, disabled, className = "", children, type = "button", ...rest }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT[variant] || VARIANT.secondary} ${SIZE[size] || SIZE.md} ${className}`}
      {...rest}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true"></span>
      ) : icon ? (
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}
