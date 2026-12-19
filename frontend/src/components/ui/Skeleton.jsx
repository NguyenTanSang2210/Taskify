// P5-A1 — khung xám giữ chỗ khi đang tải (một kiểu duy nhất thay vòng xoay, khối nhấp nháy, chữ "Đang tải...").
export default function Skeleton({ className = "h-4 w-full", rounded = "rounded-md" }) {
  return <span className={`block animate-pulse bg-surface-container-high ${rounded} ${className}`} aria-hidden="true"></span>;
}

/** Vài dòng giữ chỗ cho một khối nội dung, kèm nhãn cho trình đọc màn hình. */
export function SkeletonBlock({ lines = 3, label = "Đang tải dữ liệu" }) {
  return (
    <div role="status" aria-label={label} className="bg-card border border-outline-variant/60 rounded-2xl p-6 space-y-3">
      <Skeleton className="h-5 w-1/3" />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={`h-4 ${i === lines - 1 ? "w-2/3" : "w-full"}`} />
      ))}
    </div>
  );
}
