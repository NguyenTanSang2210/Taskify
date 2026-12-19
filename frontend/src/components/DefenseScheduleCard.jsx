import { useCallback, useState } from "react";
import { defenseApi, fmtDateTime } from "../api/defenseApi";
import useLoadEffect from "../hooks/useLoadEffect";

/** P5-B4 — sinh viên: lịch bảo vệ của đề tài đã được duyệt (chỉ hiện khi khoa đã xếp hội đồng). */
export default function DefenseScheduleCard() {
  const [items, setItems] = useState([]);
  const load = useCallback(async () => {
    try {
      setItems((await defenseApi.schedule()) || []);
    } catch {
      setItems([]);
    }
  }, []);
  useLoadEffect(load);
  if (items.length === 0) return null;
  return (
    <section className="rounded-2xl border border-primary/30 bg-primary-container/40 p-5 space-y-3" aria-label="Lịch bảo vệ">
      <h2 className="text-lg font-semibold text-on-surface">Lịch bảo vệ</h2>
      {items.map((s) => (
        <div key={`${s.committeeId}-${s.topicId}`} className="space-y-1 text-[15px]">
          <p><span className="font-semibold">{fmtDateTime(s.slotAt || s.defenseAt)}</span> · {s.location || "Chưa có phòng"} · {s.committeeName}</p>
          <p className="text-on-surface-variant">Đề tài: {s.topicTitle} · Phản biện: {s.reviewerName || "chưa phân công"}</p>
          {s.members.length > 0 && (
            <p className="text-[13px] text-on-surface-variant">Hội đồng: {s.members.map((m) => `${m.fullName} (${m.roleLabel.toLowerCase()})`).join(", ")}</p>
          )}
        </div>
      ))}
    </section>
  );
}
