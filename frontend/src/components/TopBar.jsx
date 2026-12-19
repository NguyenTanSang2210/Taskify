import NotificationsBell from "./NotificationsBell";
import { ThemeCycleButton } from "./ThemeSwitch";

export default function TopBar({ user, portalTitle, onOpenMobile }) {
  const initial = user?.fullName?.trim()?.charAt(0) || "U";
  return (
    <header className="print:hidden sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-outline-variant/50 flex justify-between items-center px-4 md:px-8 h-16 w-full">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <button type="button" aria-label="Mở menu"
          className="p-2 rounded-xl hover:bg-surface-container-high transition-colors md:hidden text-on-surface-variant min-h-11 min-w-11"
          onClick={onOpenMobile}
        >
          <span className="material-symbols-outlined" aria-hidden="true">menu</span>
        </button>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <ThemeCycleButton userId={user?.id} />
        <NotificationsBell />
        <div className="h-8 w-px bg-outline-variant/60 mx-1" aria-hidden="true"></div>
        <div className="flex items-center gap-3 pl-1">
          <div className="text-right hidden sm:block leading-tight">
            <p className="text-[15px] font-semibold text-on-surface">{user?.fullName || "Người dùng"}</p>
            <p className="text-[13px] text-outline">{portalTitle}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-sm" aria-hidden="true">
            {initial}
          </div>
        </div>
      </div>
    </header>
  );
}
