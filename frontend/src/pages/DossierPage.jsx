import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { dossierApi } from "../api/dossierApi";
import { fmtDateTime, fmtScore } from "../api/defenseApi";
import { PROGRESS_STATUS, TOPIC_STATUS, statusLabel } from "../constants/status";
import useLoadEffect from "../hooks/useLoadEffect";
import Button from "../components/ui/Button";
import { ErrorState, LoadingState } from "../components/PageState";

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString("vi-VN") : "—");

/**
 * P5-C5 — hồ sơ đồ án của một đề tài, dạng in được: bấm "In / lưu PDF" rồi chọn "Lưu thành PDF" trong hộp thoại in.
 * Gom thông tin đề tài, sinh viên và điểm hướng dẫn, điểm từng mốc, báo cáo tiến độ và kết quả bảo vệ.
 */
export default function DossierPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      setData(await dossierApi.get(topicId));
    } catch (e) {
      setError(e.message || "Không tải được hồ sơ đồ án");
    }
  }, [topicId]);
  useLoadEffect(load);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState />;
  const { topic, students, milestones, reports, defense } = data;
  const ms = milestones?.milestones || [];
  const boardRows = milestones?.students || [];

  return (
    <article className="mx-auto max-w-5xl space-y-8 bg-card p-4 md:p-6 text-on-surface print:max-w-none print:p-0 print:text-black">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button variant="ghost" icon="arrow_back" onClick={() => navigate(-1)}>Quay lại</Button>
        <Button variant="primary" icon="print" onClick={() => window.print()}>In / lưu PDF</Button>
      </div>

      <header className="space-y-1 text-center">
        <p className="text-[13px]">{topic.departmentName}{topic.workspaceName ? ` · ${topic.workspaceName}` : ""}</p>
        <h1 className="text-2xl font-bold">Hồ sơ đồ án</h1>
        <p className="text-lg font-semibold">{topic.title}</p>
        <p className="text-[13px] text-on-surface-variant print:text-black">
          Xuất ngày {fmtDateTime(data.generatedAt)} bởi {data.generatedBy}
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">1. Thông tin đề tài</h2>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-[15px] sm:grid-cols-[max-content_1fr]">
          <dt className="font-semibold">Giảng viên hướng dẫn</dt><dd>{topic.supervisorName || "—"}</dd>
          {topic.teamName && (<><dt className="font-semibold">Nhóm</dt><dd>{topic.teamName}</dd></>)}
          <dt className="font-semibold">Trạng thái</dt><dd>{statusLabel(TOPIC_STATUS, topic.status) || "—"}</dd>
        </dl>
        {topic.description && <p className="whitespace-pre-line text-[15px]">{topic.description}</p>}
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">2. Sinh viên thực hiện</h2>
        <div className="overflow-x-auto">
          <table className="data-table min-w-[560px]">
            <thead>
              <tr>
                <th scope="col">Sinh viên</th>
                <th scope="col">Lớp</th>
                <th scope="col" className="text-right">Điểm hướng dẫn</th>
                <th scope="col">Nhận xét</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <th scope="row" className="font-normal"><span className="font-semibold">{s.fullName}</span><span className="block text-[13px]">{s.studentCode}</span></th>
                  <td>{s.className || "—"}</td>
                  <td className="text-right tabular-nums">{fmtScore(s.supervisorScore)}</td>
                  <td className="whitespace-pre-line">{s.supervisorFeedback || "—"}</td>
                </tr>
              ))}
              {students.length === 0 && <tr><td colSpan={4} className="text-center">Đề tài chưa có sinh viên được duyệt.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2 break-inside-avoid">
        <h2 className="text-lg font-semibold">3. Mốc và điểm từng mốc</h2>
        {ms.length === 0 ? <p className="text-[15px]">Đề tài chưa có mốc.</p> : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[560px]">
              <thead>
                <tr>
                  <th scope="col">Sinh viên</th>
                  {ms.map((m) => (
                    <th key={m.id} scope="col" className="text-right">
                      {m.title}<span className="block text-[12px] font-normal">hạn {fmtDate(m.deadline)}{m.weight ? ` · ${m.weight}%` : ""}</span>
                    </th>
                  ))}
                  <th scope="col" className="text-right">Điểm đề xuất</th>
                </tr>
              </thead>
              <tbody>
                {boardRows.map((r) => (
                  <tr key={r.studentId}>
                    <th scope="row" className="font-normal font-semibold">{r.fullName}</th>
                    {r.cells.map((c) => (
                      <td key={c.milestoneId} className="text-right tabular-nums">
                        {fmtScore(c.score)}
                        <span className="block text-[12px]">{c.submittedAt ? (c.late ? "nộp trễ" : "đúng hạn") : "chưa nộp"}</span>
                      </td>
                    ))}
                    <td className="text-right font-bold tabular-nums">{fmtScore(r.weightedScore)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">4. Báo cáo tiến độ</h2>
        {reports.length === 0 ? <p className="text-[15px]">Chưa có báo cáo tiến độ.</p> : (
          <ol className="space-y-3">
            {reports.map((r) => (
              <li key={r.id} className="break-inside-avoid rounded-xl border border-outline-variant/40 p-3 print:border-black/30">
                <p className="font-semibold">{r.title}</p>
                <p className="text-[13px] text-on-surface-variant print:text-black">
                  {fmtDate(r.createdAt)} · {r.studentName} · {statusLabel(PROGRESS_STATUS, r.status)}{r.milestoneTitle ? ` · ${r.milestoneTitle}` : ""}
                </p>
                {r.lecturerComment && <p className="mt-1 whitespace-pre-line text-[15px]">Nhận xét: {r.lecturerComment}</p>}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="space-y-2 break-inside-avoid">
        <h2 className="text-lg font-semibold">5. Bảo vệ</h2>
        {!defense ? <p className="text-[15px]">Đề tài chưa được xếp vào hội đồng bảo vệ.</p> : (
          <>
            <p className="text-[15px]">
              {defense.committeeName} · {defense.location || "Chưa có phòng"} · {fmtDateTime(defense.slotAt || defense.defenseAt)}
            </p>
            <p className="text-[15px]">Phản biện: {defense.reviewerName || "Chưa phân công"}</p>
            <p className="text-[15px]">Hội đồng: {defense.members.map((m) => `${m.fullName} (${m.roleLabel.toLowerCase()})`).join(", ") || "—"}</p>
            {data.defenseScoresHidden ? (
              <p className="text-[13px] text-on-surface-variant print:text-black">Điểm bảo vệ hiện ở đây khi đợt đồ án kết thúc.</p>
            ) : defense.students.length > 0 && (
              <div className="overflow-x-auto">
                <table className="data-table min-w-[560px]">
                  <thead>
                    <tr>
                      <th scope="col">Sinh viên</th>
                      <th scope="col" className="text-right">Hướng dẫn</th>
                      <th scope="col" className="text-right">Phản biện</th>
                      <th scope="col" className="text-right">TB hội đồng</th>
                      <th scope="col" className="text-right">Tổng hợp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {defense.students.map((s) => (
                      <tr key={s.studentId}>
                        <th scope="row" className="font-normal font-semibold">{s.fullName}</th>
                        <td className="text-right tabular-nums">{fmtScore(s.supervisorScore)}</td>
                        <td className="text-right tabular-nums">{fmtScore(s.reviewerScore)}</td>
                        <td className="text-right tabular-nums">{fmtScore(s.councilAverage)}</td>
                        <td className="text-right font-bold tabular-nums">{fmtScore(s.finalScore)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {!data.defenseScoresHidden && <p className="text-[13px] text-on-surface-variant print:text-black">{defense.formula} Ô "—" là phần chưa có điểm.</p>}
          </>
        )}
      </section>
    </article>
  );
}
