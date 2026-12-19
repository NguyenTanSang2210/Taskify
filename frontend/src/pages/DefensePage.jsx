import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { defenseApi, fmtDateTime, fmtScore } from "../api/defenseApi";
import useLoadEffect from "../hooks/useLoadEffect";
import Button from "../components/ui/Button";
import StatusChip from "../components/ui/StatusChip";
import InlineNotice from "../components/InlineNotice";
import { EmptyState, ErrorState, LoadingState } from "../components/PageState";

/** P5-B4 — giảng viên: đề tài mình chấm bảo vệ (thành viên hội đồng) hoặc phản biện. */
export default function DefensePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try {
      setItems((await defenseApi.mine()) || []);
    } catch (e) {
      setError(e.message || "Không tải được lịch bảo vệ");
    } finally {
      setLoading(false);
    }
  }, []);
  useLoadEffect(load);

  const pending = items.reduce((n, a) => n + a.students.filter((s) => (a.council && s.councilScore == null) || (a.reviewer && s.reviewerScore == null)).length, 0);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-on-surface">Bảo vệ đồ án</h1>
        <p className="mt-1 text-[15px] text-on-surface-variant">Chấm điểm cho các đề tài trong hội đồng của bạn và các đề tài bạn phản biện. Điểm thang 10.</p>
      </header>
      {notice && <InlineNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} autoHideMs={3000} />}
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : items.length === 0 ? (
        <EmptyState icon="groups" title="Bạn chưa có lịch bảo vệ nào">Khi khoa xếp bạn vào hội đồng hoặc phân công phản biện, đề tài sẽ hiện ở đây.</EmptyState>
      ) : (
        <>
          <StatusChip tone={pending ? "warning" : "success"}>{pending ? `${pending} lượt chấm còn chờ bạn` : "Bạn đã chấm hết"}</StatusChip>
          {items.map((a) => <AssignmentCard key={a.defenseTopicId} a={a} onSaved={load} setNotice={setNotice} />)}
        </>
      )}
    </div>
  );
}

function AssignmentCard({ a, onSaved, setNotice }) {
  return (
    <section className="space-y-4 rounded-2xl border border-outline-variant bg-card p-5" aria-labelledby={`dt-${a.defenseTopicId}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[13px] text-on-surface-variant">{a.committeeName} · {a.location || "Chưa có phòng"} · {fmtDateTime(a.slotAt || a.defenseAt)}</p>
          <h2 id={`dt-${a.defenseTopicId}`} className="text-lg font-semibold text-on-surface">{a.topicTitle}</h2>
          <p className="text-[13px] text-on-surface-variant">Hướng dẫn: {a.supervisorName || "—"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {a.council && <StatusChip tone="info">Thành viên hội đồng</StatusChip>}
          {a.reviewer && <StatusChip tone="info">Phản biện</StatusChip>}
          {a.council && (
            <Link to={`/defense/minutes/${a.committeeId}`} className="inline-flex min-h-9 items-center rounded-xl border border-outline-variant px-3 text-[13px] font-semibold hover:bg-surface-container">Biên bản</Link>
          )}
        </div>
      </div>
      {!a.canScore && <p className="text-[13px] text-on-surface-variant">Chỉ chấm được khi đợt đang thực hiện.</p>}
      {a.students.length === 0 ? (
        <p className="text-[15px] text-on-surface-variant">Đề tài chưa có sinh viên được duyệt.</p>
      ) : (
        <ul className="divide-y divide-outline-variant/60">
          {a.students.map((s) => (
            <li key={s.studentId} className="space-y-3 py-3">
              <p className="text-[15px]"><span className="font-semibold">{s.fullName}</span> <span className="text-on-surface-variant">· {s.studentCode}</span></p>
              <div className="grid gap-3 md:grid-cols-2">
                {a.council && <ScoreForm a={a} s={s} kind="COUNCIL" label="Điểm hội đồng" score={s.councilScore} comment={s.councilComment} onSaved={onSaved} setNotice={setNotice} />}
                {a.reviewer && <ScoreForm a={a} s={s} kind="REVIEWER" label="Điểm phản biện" score={s.reviewerScore} comment={s.reviewerComment} onSaved={onSaved} setNotice={setNotice} />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ScoreForm({ a, s, kind, label, score, comment, onSaved, setNotice }) {
  const [value, setValue] = useState(score == null ? "" : String(score));
  const [text, setText] = useState(comment || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const id = `${kind}-${a.defenseTopicId}-${s.studentId}`;

  const save = async (e) => {
    e.preventDefault();
    const n = Number(String(value).replace(",", "."));
    if (value === "" || Number.isNaN(n) || n < 0 || n > 10) {
      setError("Nhập điểm từ 0 đến 10.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await defenseApi.score(a.defenseTopicId, s.studentId, { kind, score: n, comment: text });
      setNotice({ type: "success", message: `Đã lưu ${label.toLowerCase()} cho ${s.fullName}.` });
      await onSaved();
    } catch (err) {
      setError(err.message || "Không lưu được điểm.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-2 rounded-xl bg-surface-container-low p-3" aria-label={`${label} của ${s.fullName}`}>
      <div className="flex items-end gap-2">
        <div>
          <label htmlFor={`${id}-score`} className="block text-[13px] font-semibold text-on-surface-variant">{label}</label>
          <input id={`${id}-score`} inputMode="decimal" value={value} disabled={!a.canScore} onChange={(e) => setValue(e.target.value)}
            className="min-h-11 w-24 rounded-xl border border-outline-variant bg-card px-3 text-lg font-semibold tabular-nums" />
        </div>
        {score != null && <span className="pb-2 text-[13px] text-on-surface-variant">Đã chấm {fmtScore(score)}</span>}
      </div>
      <label htmlFor={`${id}-comment`} className="sr-only">Nhận xét {label.toLowerCase()} của {s.fullName}</label>
      <textarea id={`${id}-comment`} rows={2} value={text} disabled={!a.canScore} onChange={(e) => setText(e.target.value)} maxLength={5000}
        placeholder="Nhận xét" className="w-full rounded-xl border border-outline-variant bg-card px-3 py-2 text-[15px]" />
      {error && <p role="alert" className="text-[15px] text-error">{error}</p>}
      {a.canScore && <Button type="submit" size="sm" variant="primary" loading={busy}>Lưu điểm</Button>}
    </form>
  );
}
