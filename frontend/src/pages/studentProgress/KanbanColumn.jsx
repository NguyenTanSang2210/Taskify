import { useState } from "react";
import { STATUS_CONFIG } from "./kanbanConfig";
import KanbanCard from "./KanbanCard";

/** P5-A4 — một cột của bảng tiến độ; thả thẻ (chuột) để chuyển trạng thái. */
export default function KanbanColumn({ status, cards, onMove, onOpen, selectedId, updatingId, filtered }) {
  const cfg = STATUS_CONFIG[status];
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const id = Number(e.dataTransfer.getData("progressId"));
    if (id && e.dataTransfer.getData("currentStatus") !== status) onMove(id, status);
  };

  return (
    <section
      aria-label={`${cfg.label}, ${cards.length} việc`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      className={`flex flex-col gap-2.5 rounded-2xl p-3 min-h-[320px] transition-colors ${dragOver ? "bg-primary-container/60 ring-2 ring-primary" : "bg-surface-container"}`}
    >
      <h2 className="flex items-center gap-2 px-1 pt-1 text-[15px] font-semibold text-on-surface">
        <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} aria-hidden="true"></span>
        {cfg.label}
        <span className="ml-auto text-[13px] font-medium text-on-surface-variant tabular-nums">{cards.length}</span>
      </h2>
      {cards.length === 0 ? (
        <p className="px-1 py-2 text-[15px] text-on-surface-variant">{filtered ? "Không có việc nào khớp bộ lọc." : cfg.empty}</p>
      ) : (
        cards.map((item) => (
          <KanbanCard key={item.id} item={item} onMove={onMove} onOpen={onOpen}
            selected={selectedId === item.id} updating={updatingId === item.id} />
        ))
      )}
    </section>
  );
}
