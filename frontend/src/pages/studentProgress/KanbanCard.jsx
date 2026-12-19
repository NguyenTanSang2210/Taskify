import StatusChip from "../../components/ui/StatusChip";
import { STATUS_CONFIG, dueChip, fmtDate, neighbourStatus } from "./kanbanConfig";

/**
 * P5-A4 — thẻ một việc: bấm để xem chi tiết; hai nút chuyển cột luôn hiện (bàn phím, màn cảm ứng),
 * vẫn kéo thả được bằng chuột.
 */
export default function KanbanCard({ item, onMove, onOpen, selected, updating }) {
  const due = dueChip(item);
  const prev = neighbourStatus(item.status, -1);
  const next = neighbourStatus(item.status, 1);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("progressId", String(item.id));
        e.dataTransfer.setData("currentStatus", item.status);
      }}
      className={`rounded-xl border bg-card transition-colors ${selected ? "border-primary ring-2 ring-primary-container" : "border-outline-variant/60 hover:border-outline"} ${updating ? "opacity-60" : ""}`}
    >
      <button type="button" onClick={() => onOpen(item.id)} aria-pressed={selected}
        className="w-full text-left p-3.5 flex flex-col gap-2 rounded-xl">
        <span className="text-[15px] font-semibold leading-snug text-on-surface line-clamp-2">{item.title}</span>
        <span className="flex flex-wrap gap-1.5">
          {due ? <StatusChip tone={due[0]}>{due[1]}</StatusChip> : <span className="text-[13px] text-outline">Tạo {fmtDate(item.createdAt)}</span>}
          {item.lecturerComment && <StatusChip tone="info">Có nhận xét</StatusChip>}
          {item.fileUrl && <StatusChip tone="neutral">Có tệp</StatusChip>}
        </span>
      </button>
      <div className="flex justify-end gap-1.5 px-3 pb-3">
        <button type="button" disabled={!prev || updating} onClick={() => onMove(item.id, prev)}
          aria-label={prev ? `Chuyển "${item.title}" về ${STATUS_CONFIG[prev].label}` : "Đã ở cột đầu"}
          className="min-w-9 min-h-9 rounded-md border border-outline-variant/60 bg-surface-container-low text-on-surface disabled:opacity-35">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">chevron_left</span>
        </button>
        <button type="button" disabled={!next || updating} onClick={() => onMove(item.id, next)}
          aria-label={next ? `Chuyển "${item.title}" sang ${STATUS_CONFIG[next].label}` : "Đã ở cột cuối"}
          className="min-w-9 min-h-9 rounded-md border border-outline-variant/60 bg-surface-container-low text-on-surface disabled:opacity-35">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">chevron_right</span>
        </button>
      </div>
    </div>
  );
}
