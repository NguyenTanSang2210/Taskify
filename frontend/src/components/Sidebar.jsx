import BrandMark from "./BrandMark";
import NavItem from "./NavItem";
import { DASHBOARD_ITEM, NOTIFICATIONS_ITEM, PROFILE_ITEM, ROLE_SECTIONS } from "../config/navigation";

const sectionTitle = "text-[13px] font-medium text-outline mb-1 ml-3";

export default function Sidebar({ roleName, collapsed, onToggleCollapsed, mobileOpen, onCloseMobile, onLogout }) {
  const section = ROLE_SECTIONS[roleName];
  return (
    <aside
      className={`print:hidden fixed left-0 top-0 h-full bg-card flex flex-col py-5 px-3 gap-4 z-[1050] border-r border-outline-variant/60 transition-[width,transform] duration-200 ease-out ${
        mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}
      style={{ width: collapsed ? 80 : 264 }}
      aria-label="Menu chính"
    >
      <div className={`flex items-center gap-3 px-2 mb-2 ${collapsed ? "justify-center" : ""}`}>
        <BrandMark size={32} />
        {!collapsed && <span className="text-[19px] font-bold tracking-tight text-on-surface">Taskify</span>}
      </div>

      <nav className="flex-1 flex flex-col gap-1 overflow-y-auto" aria-label="Trang">
        <NavItem {...DASHBOARD_ITEM} collapsed={collapsed} onClick={onCloseMobile} />
        {section && (
          <div className="flex flex-col gap-1 pt-3 mt-2 border-t border-outline-variant/50">
            {!collapsed && <p className={sectionTitle}>{section.title}</p>}
            {section.items.map((item) => (
              <NavItem key={item.to} {...item} collapsed={collapsed} onClick={onCloseMobile} />
            ))}
          </div>
        )}
      </nav>

      <div className="mt-auto flex flex-col gap-1 border-t border-outline-variant/50 pt-3">
        {!collapsed && <p className={sectionTitle}>Cá nhân</p>}
        <NavItem {...NOTIFICATIONS_ITEM} collapsed={collapsed} onClick={onCloseMobile} />
        <NavItem {...PROFILE_ITEM} collapsed={collapsed} onClick={onCloseMobile} />
        <button
          type="button"
          onClick={onLogout}
          aria-label={collapsed ? "Đăng xuất" : undefined}
          className="flex items-center gap-3 px-3 py-2.5 min-h-11 rounded-xl text-error hover:bg-error-container transition-colors w-full text-left"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">logout</span>
          {!collapsed && <span className="text-[15px]">Đăng xuất</span>}
        </button>
      </div>

      <button
        type="button"
        className="hidden md:flex items-center justify-center min-h-10 rounded-xl border border-outline-variant/60 text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
        onClick={() => onToggleCollapsed(!collapsed)}
        aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
        aria-expanded={!collapsed}
      >
        <span className="material-symbols-outlined text-lg" aria-hidden="true">{collapsed ? "last_page" : "first_page"}</span>
      </button>
    </aside>
  );
}
