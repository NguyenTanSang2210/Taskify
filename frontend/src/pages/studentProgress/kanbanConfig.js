// Cấu hình bảng tiến độ của sinh viên (P3-11; giao diện mới P5-A4)
import { PROGRESS_STATUS } from "../../constants/status";
import { daysUntil } from "../projectSpace/milestoneUtils";

export const STATUS_CONFIG = {
  TODO: { label: PROGRESS_STATUS.TODO, dot: "bg-outline", empty: "Chưa có việc nào cần làm." },
  IN_PROGRESS: { label: PROGRESS_STATUS.IN_PROGRESS, dot: "bg-primary", empty: "Chuyển việc sang đây khi bắt đầu làm." },
  DONE: { label: PROGRESS_STATUS.DONE, dot: "bg-success", empty: "Chuyển việc sang đây khi làm xong." },
};

export const STATUS_ORDER = ["TODO", "IN_PROGRESS", "DONE"];

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

/** Việc chưa xong đã quá hạn chót. */
export const isOverdue = (item, now = new Date()) =>
  item.status !== "DONE" && item.deadline != null && daysUntil(item.deadline, now) < 0;

/** Nhãn hạn của một việc: [tone StatusChip, chữ] hoặc null khi không có hạn. */
export function dueChip(item, now = new Date()) {
  if (!item.deadline) return null;
  if (item.status === "DONE") return ["neutral", `Hạn ${fmtDate(item.deadline)}`];
  const d = daysUntil(item.deadline, now);
  if (d < 0) return ["danger", `Quá hạn ${-d} ngày`];
  if (d === 0) return ["warning", "Hạn hôm nay"];
  if (d <= 3) return ["warning", `Còn ${d} ngày`];
  return ["neutral", `Hạn ${fmtDate(item.deadline)}`];
}

export const FILTERS = [
  { key: "all", label: "Tất cả", test: () => true },
  { key: "comment", label: "Có nhận xét", test: (x) => Boolean(x.lecturerComment) },
  { key: "overdue", label: "Quá hạn", test: (x) => isOverdue(x) },
];

/** Trạng thái liền trước/sau trong STATUS_ORDER (null ở hai đầu). */
export const neighbourStatus = (status, step) => STATUS_ORDER[STATUS_ORDER.indexOf(status) + step] ?? null;
