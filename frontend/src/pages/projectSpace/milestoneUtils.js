export const fmtDeadline = (iso) => (iso ? new Date(iso).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "—");

/** Trạng thái nộp của một ô: chưa nộp / đúng hạn / trễ hạn (trễ hạn chỉ khi lần nộp đầu sau hạn chót). */
export function submissionState(cell, milestone, now = new Date()) {
    if (cell?.submittedAt) return cell.late ? { label: "Nộp trễ", tone: "bg-warning-container text-on-warning-container" } : { label: "Đúng hạn", tone: "bg-success-container text-on-success-container" };
    const overdue = milestone?.deadline && new Date(milestone.deadline) < now;
    return overdue ? { label: "Quá hạn, chưa nộp", tone: "bg-error-container text-on-error-container" } : { label: "Chưa nộp", tone: "bg-surface-container text-on-surface-variant" };
}

/** Chuỗi datetime-local (yyyy-MM-ddTHH:mm) từ ISO của API. */
export const toLocalInput = (iso) => (iso ? iso.slice(0, 16) : "");

const DAY_MS = 24 * 60 * 60 * 1000;

/** Số ngày (làm tròn lên) từ `now` tới hạn chót; âm khi đã quá hạn. */
export function daysUntil(deadline, now = new Date()) {
    if (!deadline) return null;
    return Math.ceil((new Date(deadline) - now) / DAY_MS);
}

/**
 * P5-A3 — giai đoạn của một mốc với sinh viên, dùng cho lộ trình đồ án:
 * graded (đã chấm) · submitted (đã nộp, chờ chấm) · overdue (quá hạn chưa nộp) · soon (≤ 7 ngày) · upcoming.
 * tone khớp StatusChip.
 */
export function milestoneStage(cell, milestone, now = new Date()) {
    if (cell?.score != null) return { key: "graded", tone: "success", label: `${String(cell.score).replace(".", ",")} điểm` };
    if (cell?.submittedAt) return { key: "submitted", tone: "info", label: cell.late ? "Nộp trễ, chờ chấm" : "Đã nộp, chờ chấm" };
    const days = daysUntil(milestone?.deadline, now);
    if (days == null) return { key: "upcoming", tone: "neutral", label: "Chưa có hạn" };
    if (days < 0) return { key: "overdue", tone: "danger", label: `Quá hạn ${-days} ngày` };
    if (days === 0) return { key: "soon", tone: "warning", label: "Hạn hôm nay" };
    if (days <= 7) return { key: "soon", tone: "warning", label: `Còn ${days} ngày` };
    return { key: "upcoming", tone: "neutral", label: `Còn ${days} ngày` };
}

/** Mốc nên làm tiếp: mốc chưa nộp có hạn gần nhất (kể cả quá hạn), không có thì null. */
export function nextMilestoneIndex(milestones, cells) {
    let best = -1;
    milestones.forEach((m, i) => {
        if (cells?.[i]?.submittedAt || cells?.[i]?.score != null) return;
        if (best === -1 || new Date(m.deadline) < new Date(milestones[best].deadline)) best = i;
    });
    return best === -1 ? null : best;
}
