import { NavLink } from "react-router-dom";

// P5-A1: mục đang chọn là khối mực đặc (rõ cả khi thu gọn chỉ còn icon), mục khác chữ phụ, rê chuột nền xám nhạt
const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-3 py-2.5 min-h-11 rounded-xl transition-colors ${
    isActive
      ? "bg-ink text-on-ink font-semibold"
      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
  }`;

/** Một mục menu bên trái: icon Material Symbols + nhãn (khi thu gọn, nhãn thành tên đọc cho trình đọc màn hình và tooltip). */
export default function NavItem({ to, icon, label, end, collapsed, onClick }) {
  return (
    <NavLink to={to} end={end} onClick={onClick} className={linkClass}
      aria-label={collapsed ? label : undefined} title={collapsed ? label : undefined}>
      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{icon}</span>
      {!collapsed && <span className="text-[15px]">{label}</span>}
    </NavLink>
  );
}
