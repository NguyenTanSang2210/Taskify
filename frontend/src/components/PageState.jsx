// Trạng thái đang tải / rỗng / lỗi thống nhất giữa các trang (P4-11, giao diện mới P5-A1).
import Button from "./ui/Button";
import { SkeletonBlock } from "./ui/Skeleton";

const box = "bg-card rounded-2xl border border-outline-variant/60 p-8 md:p-10 text-center";

export function LoadingState({ label = "Đang tải dữ liệu" }) {
  return <SkeletonBlock lines={3} label={label} />;
}

export function EmptyState({ icon = "inbox", title, children, action }) {
  return (
    <div className={`${box} border-dashed`}>
      <span className="material-symbols-outlined text-4xl text-outline" aria-hidden="true">{icon}</span>
      <p className="mt-3 text-base font-semibold text-on-surface">{title}</p>
      {children && <p className="mt-1 text-[15px] text-on-surface-variant max-w-md mx-auto">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className={box} role="alert">
      <span className="material-symbols-outlined text-4xl text-error" aria-hidden="true">error</span>
      <p className="mt-3 text-base font-semibold text-on-surface">Không tải được dữ liệu</p>
      {message && <p className="mt-1 text-[15px] text-on-surface-variant">{message}</p>}
      {onRetry && (
        <div className="mt-5">
          <Button icon="refresh" onClick={onRetry}>Thử lại</Button>
        </div>
      )}
    </div>
  );
}
