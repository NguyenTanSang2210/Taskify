import { useState } from "react";
import StatusChip from "./ui/StatusChip";
import { fmtDeadline, milestoneStage } from "../pages/projectSpace/milestoneUtils";

const DOT = {
  graded: "bg-success text-on-secondary",
  submitted: "bg-primary-container text-on-primary-container border-2 border-primary",
  overdue: "bg-card text-error border-[3px] border-error",
  soon: "bg-card text-warning border-[3px] border-warning",
  upcoming: "bg-card text-on-surface-variant border-2 border-outline-variant",
};

const shortDate = (iso) => (iso ? new Date(iso).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }) : "—");

/**
 * P5-A3 — lộ trình đồ án: các mốc theo thứ tự hạn, đoạn đã xong tô xanh lá; bấm một mốc để xem yêu cầu,
 * trọng số, nhận xét. Màn hẹp cuộn ngang trong khung, trang không cuộn ngang.
 * @param {{ milestones: object[], cells: object[], initialIndex?: number|null, renderAction?: (m, cell, stage) => any }} props
 */
export default function MilestoneTrack({ milestones, cells = [], initialIndex = null, renderAction }) {
  const [picked, setPicked] = useState(initialIndex ?? 0);
  if (!milestones?.length) return null;

  const stages = milestones.map((m, i) => milestoneStage(cells[i], m));
  const doneCount = stages.filter((s) => s.key === "graded" || s.key === "submitted").length;
  const n = milestones.length;
  const fill = n > 1 ? Math.min(doneCount, n - 1) / (n - 1) : 0;
  const sel = Math.min(picked, n - 1);
  const m = milestones[sel];
  const cell = cells[sel] || {};
  const stage = stages[sel];

  return (
    <div>
      <div className="overflow-x-auto -mx-2 px-2 pb-1">
        <div className="relative" style={{ minWidth: `${Math.max(n * 128, 320)}px` }}>
          <div className="absolute h-1 rounded-full bg-surface-container-high top-5" style={{ left: `${50 / n}%`, right: `${50 / n}%` }} aria-hidden="true"></div>
          <div className="absolute h-1 rounded-full bg-success top-5" style={{ left: `${50 / n}%`, width: `${fill * (100 - 100 / n)}%` }} aria-hidden="true"></div>
          <ol className="relative grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} aria-label="Các mốc của đồ án">
            {milestones.map((ms, i) => {
              const st = stages[i];
              const on = i === sel;
              return (
                <li key={ms.id} className="flex">
                  <button type="button" onClick={() => setPicked(i)} aria-pressed={on}
                    className={`w-full flex flex-col items-center gap-1.5 px-1 pb-2 rounded-xl text-center hover:bg-surface-container-low ${on ? "bg-surface-container-low" : ""}`}>
                    <span className={`w-10 h-10 rounded-full flex items-center justify-center text-[15px] font-bold ${DOT[st.key]} ${on ? "ring-4 ring-primary-container" : ""}`} aria-hidden="true">
                      {st.key === "graded" || st.key === "submitted"
                        ? <span className="material-symbols-outlined text-[20px]">check</span>
                        : i + 1}
                    </span>
                    <span className="text-[15px] font-semibold leading-snug text-on-surface">{ms.title}</span>
                    <span className="text-[13px] text-on-surface-variant">Hạn {shortDate(ms.deadline)}</span>
                    <StatusChip tone={st.tone}>{st.label}</StatusChip>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-surface-container-low p-4 flex flex-wrap gap-4 items-start justify-between" aria-live="polite">
        <div className="min-w-0 max-w-2xl">
          <p className="text-[15px] font-semibold text-on-surface">{m.title}, hạn {fmtDeadline(m.deadline)}</p>
          {m.description && <p className="mt-1 text-[15px] text-on-surface-variant whitespace-pre-wrap">{m.description}</p>}
          {cell.feedback && (
            <p className="mt-2 text-[15px]"><span className="font-semibold">Nhận xét của giảng viên:</span> {cell.feedback}</p>
          )}
          <p className="mt-1 text-[13px] text-outline">{m.weight != null ? `Trọng số ${m.weight}%` : "Mốc không tính điểm"}</p>
        </div>
        {renderAction && <div className="shrink-0">{renderAction(m, cell, stage)}</div>}
      </div>
    </div>
  );
}
