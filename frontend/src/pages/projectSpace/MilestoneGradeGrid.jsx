import { useState } from "react";
import Button from "../../components/ui/Button";
import StatusChip from "../../components/ui/StatusChip";
import { criteriaTotal, fmtDeadline } from "./milestoneUtils";

const QUICK = [6, 7, 8, 8.5, 9, 10];
const fmtScore = (v) => (v == null ? "—" : String(v).replace(".", ","));

/** Trạng thái một ô với giảng viên: chờ chấm / đã chấm / chưa nộp / quá hạn chưa nộp. */
export function cellState(cell, milestone, now = new Date()) {
  if (cell?.score != null) return { tone: "success", label: "Đã chấm" };
  if (cell?.submittedAt) return { tone: "warning", label: cell.late ? "Nộp trễ, chờ chấm" : "Chờ chấm" };
  if (milestone?.deadline && new Date(milestone.deadline) < now) return { tone: "danger", label: "Quá hạn, chưa nộp" };
  return { tone: "neutral", label: "Chưa nộp" };
}

/** Ô đầu tiên đã nộp mà chưa chấm, bỏ qua ô `skip` ({ studentId, milestoneId }). */
export function nextPending(board, skip) {
  for (const s of board.students) {
    for (const c of s.cells) {
      if (skip && s.studentId === skip.studentId && c.milestoneId === skip.milestoneId) continue;
      if (c.submittedAt && c.score == null) return { studentId: s.studentId, milestoneId: c.milestoneId };
    }
  }
  return null;
}

const targetOf = (board, t) => {
  if (!t) return null;
  const s = board.students.find((x) => x.studentId === t.studentId);
  const i = board.milestones.findIndex((m) => m.id === t.milestoneId);
  return s && i >= 0 ? { student: s, milestone: board.milestones[i], cell: s.cells[i] } : null;
};

/**
 * P5-A5 — chấm theo mốc cho giảng viên: bảng sinh viên × mốc (bấm ô để chấm), khung chấm bên cạnh có điểm nhanh
 * và "Lưu và sang bài tiếp" tự nhảy tới bài đã nộp chưa chấm. Sửa/xóa mốc tách khỏi tiêu đề cột để khỏi bấm nhầm.
 */
export default function MilestoneGradeGrid({ board, onGrade, onEdit, onDelete, busy }) {
  const ms = board.milestones;
  const [target, setTarget] = useState(() => nextPending(board));
  const [draft, setDraft] = useState({ score: "", feedback: "", criteria: [] });
  const [error, setError] = useState("");
  const current = targetOf(board, target);
  const waiting = board.students.reduce((n, s) => n + s.cells.filter((c) => c.submittedAt && c.score == null).length, 0);

  const open = (studentId, milestoneId) => {
    const t = targetOf(board, { studentId, milestoneId });
    setTarget({ studentId, milestoneId });
    const rubric = t?.milestone?.criteria || [];
    const prev = t?.cell?.criteria;
    const fromPrev = prev && prev.length === rubric.length && prev.every((p, i) => p.title === rubric[i].title);
    setDraft({
      score: t?.cell?.score ?? "",
      feedback: t?.cell?.feedback ?? "",
      criteria: rubric.map((_, i) => (fromPrev ? String(prev[i].score) : "")),
    });
    setError("");
  };

  const rubric = current?.milestone?.criteria || [];
  const byCriteria = rubric.length > 0 ? criteriaTotal(rubric, draft.criteria) : null;

  const save = async (goNext) => {
    let score;
    let criteriaScores;
    if (byCriteria) {
      if (byCriteria.error) {
        setError(byCriteria.error);
        return;
      }
      score = byCriteria.total;
      criteriaScores = byCriteria.scores;
    } else {
      score = Number(String(draft.score).replace(",", "."));
      if (draft.score === "" || Number.isNaN(score) || score < 0 || score > 10) {
        setError("Nhập điểm từ 0 đến 10.");
        return;
      }
    }
    const next = goNext ? nextPending(board, target) : null;
    const ok = await onGrade({ milestoneId: target.milestoneId, studentId: target.studentId, score, feedback: draft.feedback, criteriaScores });
    if (ok && next) open(next.studentId, next.milestoneId);
    else if (ok) setError("");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusChip tone={waiting ? "warning" : "success"}>{waiting ? `${waiting} bài đã nộp đang chờ chấm` : "Không có bài nào chờ chấm"}</StatusChip>
        {!board.canGrade && <StatusChip tone="neutral">Chỉ chấm được khi đợt đang thực hiện</StatusChip>}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] items-start">
        <div className="overflow-x-auto rounded-2xl border border-outline-variant/60 bg-card">
          <table className="data-table min-w-[640px]">
            <thead>
              <tr>
                <th scope="col">Sinh viên</th>
                {ms.map((m) => (
                  <th key={m.id} scope="col">
                    <span className="block text-on-surface">{m.title}</span>
                    <span className="block font-normal">{m.weight != null ? `${m.weight}%` : "Không tính điểm"}, hạn {fmtDeadline(m.deadline)}</span>
                  </th>
                ))}
                <th scope="col" className="text-right">Điểm đề xuất</th>
              </tr>
            </thead>
            <tbody>
              {board.students.map((s) => (
                <tr key={s.studentId}>
                  <th scope="row" className="font-normal">
                    <span className="block font-semibold">{s.fullName}</span>
                    <span className="text-[13px] text-outline">{s.studentCode}</span>
                  </th>
                  {s.cells.map((c, i) => {
                    const st = cellState(c, ms[i]);
                    const on = target?.studentId === s.studentId && target?.milestoneId === c.milestoneId;
                    return (
                      <td key={c.milestoneId}>
                        <button type="button" disabled={!board.canGrade} onClick={() => open(s.studentId, c.milestoneId)}
                          aria-pressed={on} aria-label={`${ms[i].title} của ${s.fullName}: ${c.score != null ? `${fmtScore(c.score)} điểm` : st.label}`}
                          className={`w-full text-left rounded-lg border px-2 py-1.5 min-h-11 disabled:cursor-default ${on ? "border-primary bg-primary-container/60" : "border-transparent enabled:hover:border-outline-variant"}`}>
                          <span className="block text-lg font-semibold tabular-nums">{fmtScore(c.score)}</span>
                          <StatusChip tone={st.tone}>{st.label}</StatusChip>
                        </button>
                      </td>
                    );
                  })}
                  <td className="text-right">
                    <span className="block text-lg font-bold tabular-nums">{fmtScore(s.weightedScore)}</span>
                    {s.weightedScore != null && !s.complete && <span className="text-[13px] text-outline">chưa chấm đủ</span>}
                  </td>
                </tr>
              ))}
              {board.students.length === 0 && (
                <tr><td colSpan={ms.length + 2} className="text-center text-on-surface-variant py-8">Đề tài chưa có sinh viên được duyệt.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <aside className="bg-card border border-outline-variant/60 rounded-2xl p-5 space-y-4" aria-label="Chấm bài">
          {!current ? (
            <p className="text-[15px] text-on-surface-variant">
              {board.canGrade ? "Bấm một ô trong bảng để chấm. Ô \"Chờ chấm\" là bài sinh viên đã nộp." : "Đợt chưa ở trạng thái đang thực hiện nên chưa chấm được."}
            </p>
          ) : (
            <>
              <div>
                <p className="text-[13px] text-outline">
                  {current.milestone.title}{current.cell?.submittedAt ? `, nộp ${fmtDeadline(current.cell.submittedAt)}${current.cell.late ? " (trễ hạn)" : ""}` : ", chưa nộp"}
                </p>
                <h3 className="text-xl font-semibold">{current.student.fullName}</h3>
              </div>
              {rubric.length > 0 ? (
                <fieldset className="space-y-2">
                  <legend className="text-[15px] font-semibold">Điểm theo tiêu chí</legend>
                  {rubric.map((c, i) => (
                    <label key={i} className="flex items-center justify-between gap-3 text-[15px]">
                      <span>
                        <span className="block font-semibold">{c.title}</span>
                        <span className="text-[13px] text-outline">tối đa {fmtScore(c.maxScore)}</span>
                      </span>
                      <input inputMode="decimal" value={draft.criteria[i] ?? ""} aria-label={`Điểm ${c.title}`}
                        onChange={(e) => setDraft({ ...draft, criteria: rubric.map((_, j) => (j === i ? e.target.value : draft.criteria[j] ?? "")) })}
                        className="w-20 rounded-xl border border-outline-variant bg-card px-3 py-2 text-lg font-semibold tabular-nums text-right" />
                    </label>
                  ))}
                  <p className="flex justify-between border-t border-outline-variant/60 pt-2 text-[15px] font-semibold">
                    <span>Điểm mốc</span>
                    <span className="text-xl tabular-nums">{byCriteria.error ? "—" : fmtScore(byCriteria.total)}</span>
                  </p>
                </fieldset>
              ) : (
                <>
                  <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
                    Điểm, thang 10
                    <input type="number" min="0" max="10" step="0.25" inputMode="decimal" value={draft.score}
                      onChange={(e) => setDraft({ ...draft, score: e.target.value })}
                      className="w-32 rounded-xl border border-outline-variant bg-card px-3 py-2 text-2xl font-semibold tabular-nums" />
                  </label>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Điểm nhanh">
                    {QUICK.map((q) => (
                      <button key={q} type="button" onClick={() => setDraft({ ...draft, score: String(q) })}
                        className={`min-w-11 min-h-10 rounded-lg border text-[15px] ${Number(draft.score) === q && draft.score !== "" ? "bg-ink text-on-ink border-ink" : "border-outline-variant hover:bg-surface-container"}`}>
                        {fmtScore(q)}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
                Nhận xét cho sinh viên
                <textarea rows={4} value={draft.feedback} onChange={(e) => setDraft({ ...draft, feedback: e.target.value })}
                  placeholder="Điểm mạnh, điều cần sửa trước mốc sau"
                  className="rounded-xl border border-outline-variant bg-card px-3 py-2 text-[15px] font-normal" />
              </label>
              {error && <p className="text-[15px] text-error" role="alert">{error}</p>}
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" loading={busy} onClick={() => save(true)}>Lưu và sang bài tiếp</Button>
                <Button loading={busy} onClick={() => save(false)}>Lưu điểm</Button>
              </div>
            </>
          )}
        </aside>
      </div>

      <details className="rounded-2xl border border-outline-variant/60 bg-card">
        <summary className="cursor-pointer px-5 py-3 text-[15px] font-semibold">Sửa hoặc xóa mốc ({ms.length})</summary>
        <ul className="divide-y divide-outline-variant/40 px-5 pb-3">
          {ms.map((m) => (
            <li key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-[15px]"><span className="font-semibold">{m.title}</span>, hạn {fmtDeadline(m.deadline)}{m.weight != null ? `, ${m.weight}%` : ""}</span>
              <span className="flex gap-2">
                <Button size="sm" onClick={() => onEdit(m)}>Sửa</Button>
                <Button size="sm" variant="danger" onClick={() => onDelete(m)}>Xóa</Button>
              </span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
