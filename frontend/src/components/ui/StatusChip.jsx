// P5-A1 — nhãn trạng thái: màu chỉ đi kèm, chữ luôn có (người mù màu vẫn đọc được).
const TONE = {
  success: "bg-success-container text-on-success-container",   // xong, đã duyệt, đã chấm
  warning: "bg-warning-container text-on-warning-container",   // sắp tới hạn, chờ duyệt, chờ chấm
  danger: "bg-error-container text-on-error-container",        // quá hạn, từ chối
  info: "bg-primary-container text-on-primary-container",      // có nhận xét, đang làm
  neutral: "bg-surface-container text-on-surface-variant",     // chưa mở, chưa làm
};

export default function StatusChip({ tone = "neutral", icon, children, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[13px] font-semibold leading-6 whitespace-nowrap ${TONE[tone] || TONE.neutral} ${className}`}>
      {icon && <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

/** Tông màu theo trạng thái backend — một nơi duy nhất, các trang không tự chọn màu. */
export const STATUS_TONE = {
  // đề tài
  OPEN: "success", FULL: "info", CLOSED: "neutral", COMPLETED: "success",
  // tiến độ
  TODO: "neutral", IN_PROGRESS: "info", DONE: "success",
  // đăng ký
  PENDING: "warning", APPROVED: "success", REJECTED: "danger",
};
