/** Dấu hiệu Taskify (P5-A1): trang sổ ba dòng kẻ và một chấm xanh lá = việc đã xong. Trang trí, ẩn với trình đọc màn hình. */
export default function BrandMark({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" className="shrink-0">
      <rect width="32" height="32" rx="8" className="fill-ink" />
      <path d="M9 11h14M9 16h9M9 21h5" className="stroke-surface" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="22" cy="21" r="3" fill="#3DBE94" />
    </svg>
  );
}
