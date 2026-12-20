import { useCallback, useState } from "react";
import { preferenceApi, preferencePayload } from "../api/preferenceApi";
import useLoadEffect from "../hooks/useLoadEffect";
import Button from "./ui/Button";
import StatusChip from "./ui/StatusChip";

const field = "min-h-11 w-full rounded-xl border border-outline-variant bg-card px-3 text-[15px] text-on-surface outline-none focus:border-primary";

/** P5-B5 — sinh viên: nộp tối đa 3 nguyện vọng đề tài trong đợt khoa xếp theo nguyện vọng. */
export default function PreferenceCard() {
  const [items, setItems] = useState([]);
  const load = useCallback(async () => {
    try {
      setItems((await preferenceApi.mine()) || []);
    } catch {
      setItems([]);
    }
  }, []);
  useLoadEffect(load);
  if (items.length === 0) return null;
  return items.map((w) => <WorkspacePreferences key={w.workspaceId} w={w} reload={load} />);
}

function WorkspacePreferences({ w, reload }) {
  const initial = [0, 1, 2].map((i) => (w.preferences[i] ? String(w.preferences[i].topicId) : ""));
  const [choices, setChoices] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    const p = preferencePayload(choices);
    if (p.error) {
      setMessage({ tone: "danger", text: p.error });
      return;
    }
    setBusy(true);
    try {
      await preferenceApi.submit(w.workspaceId, p.topicIds);
      setMessage({ tone: "success", text: "Đã lưu nguyện vọng. Bạn sửa được đến khi đợt khóa đăng ký." });
      await reload();
    } catch (err) {
      setMessage({ tone: "danger", text: err.message || "Không lưu được nguyện vọng." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-outline-variant bg-card p-5" aria-labelledby={`pref-${w.workspaceId}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={`pref-${w.workspaceId}`} className="text-lg font-semibold text-on-surface">Nguyện vọng đề tài · {w.workspaceName}</h2>
          <p className="text-[13px] text-on-surface-variant">
            Chọn tối đa 3 đề tài theo thứ tự ưu tiên. Khoa xét nguyện vọng 1 của mọi người trước, ai nộp trước được xét trước.
            {w.teamMode && w.teamName ? ` Nguyện vọng tính cho cả nhóm ${w.teamName} (${w.applicantSize} người).` : ""}
          </p>
        </div>
        {w.assignedTopicTitle ? <StatusChip tone="success" icon="check_circle">Đã được xếp</StatusChip>
          : w.submittedAt ? <StatusChip tone="info">Đã nộp, chờ khoa xếp</StatusChip> : <StatusChip tone="warning">Chưa nộp</StatusChip>}
      </div>

      {w.assignedTopicTitle && <p className="text-[15px]">Đề tài của bạn: <span className="font-semibold">{w.assignedTopicTitle}</span></p>}

      {w.canSubmit ? (
        <form onSubmit={save} className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <label htmlFor={`pref-${w.workspaceId}-${i}`} className="block text-[13px] font-semibold text-on-surface-variant mb-1">
                Nguyện vọng {i + 1}{i > 0 ? " (không bắt buộc)" : ""}
              </label>
              <select id={`pref-${w.workspaceId}-${i}`} className={field} value={choices[i]}
                onChange={(e) => setChoices(choices.map((c, j) => (j === i ? e.target.value : c)))}>
                <option value="">{i === 0 ? "Chọn đề tài" : "Không chọn"}</option>
                {w.options.map((o) => (
                  <option key={o.topicId} value={o.topicId} disabled={choices.some((c, j) => j !== i && c === String(o.topicId))}>
                    {o.title}{o.lecturerName ? ` · ${o.lecturerName}` : ""} · {o.capacity} chỗ
                  </option>
                ))}
              </select>
            </div>
          ))}
          {message && <p role={message.tone === "danger" ? "alert" : "status"} className={`text-[15px] ${message.tone === "danger" ? "text-error" : "text-success"}`}>{message.text}</p>}
          <Button type="submit" variant="primary" loading={busy}>{w.submittedAt ? "Lưu nguyện vọng" : "Nộp nguyện vọng"}</Button>
        </form>
      ) : (
        <>
          {w.preferences.length > 0 && (
            <ol className="list-decimal space-y-1 pl-6 text-[15px]">
              {w.preferences.map((p) => <li key={p.rank}>{p.title}{p.lecturerName ? ` · ${p.lecturerName}` : ""}</li>)}
            </ol>
          )}
          {w.blockedReason && !w.assignedTopicTitle && <p className="text-[15px] text-on-surface-variant">{w.blockedReason}</p>}
        </>
      )}
    </section>
  );
}
