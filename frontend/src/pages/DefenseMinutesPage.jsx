import { useCallback, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { defenseApi, fmtDateTime, fmtScore } from "../api/defenseApi";
import useLoadEffect from "../hooks/useLoadEffect";
import Button from "../components/ui/Button";
import { ErrorState, LoadingState } from "../components/PageState";

/**
 * P5-B4 — biên bản chấm bảo vệ của một hội đồng, dạng in được: bấm "In biên bản" rồi chọn "Lưu thành PDF" trong hộp
 * thoại in của trình duyệt. Menu và thanh trên cùng ẩn khi in.
 */
export default function DefenseMinutesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      setData(await defenseApi.minutes(id));
    } catch (e) {
      setError(e.message || "Không tải được biên bản");
    }
  }, [id]);
  useLoadEffect(load);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState />;
  const c = data.committee;
  const chair = c.members.find((m) => m.role === "CHAIR");
  const secretary = c.members.find((m) => m.role === "SECRETARY");

  return (
    <article className="mx-auto max-w-5xl space-y-6 bg-card p-6 text-on-surface print:max-w-none print:p-0 print:text-black">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button variant="ghost" icon="arrow_back" onClick={() => navigate(-1)}>Quay lại</Button>
        <Button variant="primary" icon="print" onClick={() => window.print()}>In biên bản</Button>
      </div>

      <header className="space-y-1 text-center">
        <p className="text-[13px]">{data.departmentName}</p>
        <h1 className="text-2xl font-bold">Biên bản chấm bảo vệ đồ án</h1>
        <p className="text-[15px]">{data.workspaceName} · {c.name}</p>
        <p className="text-[15px]">{c.location || "Chưa có phòng"} · {fmtDateTime(c.defenseAt)}</p>
      </header>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Thành phần hội đồng</h2>
        <ol className="list-decimal space-y-0.5 pl-6 text-[15px]">
          {c.members.map((m) => <li key={m.lecturerId}>{m.fullName}, {m.roleLabel.toLowerCase()}</li>)}
        </ol>
      </section>

      {data.topics.map(({ topic, students }) => (
        <section key={topic.defenseTopicId} className="space-y-2 break-inside-avoid">
          <h2 className="text-lg font-semibold">{topic.topicTitle}</h2>
          <p className="text-[13px] text-on-surface-variant print:text-black">
            Hướng dẫn: {topic.supervisorName || "—"} · Phản biện: {topic.reviewerName || "Chưa phân công"} · Giờ: {fmtDateTime(topic.slotAt)}
          </p>
          <div className="overflow-x-auto">
            <table className="data-table min-w-[640px]">
              <thead>
                <tr>
                  <th scope="col">Sinh viên</th>
                  <th scope="col" className="text-right">Hướng dẫn</th>
                  <th scope="col" className="text-right">Phản biện</th>
                  {c.members.map((m) => <th key={m.lecturerId} scope="col" className="text-right">{m.fullName}</th>)}
                  <th scope="col" className="text-right">TB hội đồng</th>
                  <th scope="col" className="text-right">Tổng hợp</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.studentId}>
                    <th scope="row" className="font-normal"><span className="font-semibold">{s.fullName}</span><span className="block text-[13px]">{s.studentCode}</span></th>
                    <td className="text-right tabular-nums">{fmtScore(s.supervisorScore)}</td>
                    <td className="text-right tabular-nums">{fmtScore(s.reviewerScore)}</td>
                    {s.councilScores.map((x) => <td key={x.lecturerId} className="text-right tabular-nums">{fmtScore(x.score)}</td>)}
                    <td className="text-right tabular-nums">{fmtScore(s.councilAverage)}</td>
                    <td className="text-right font-bold tabular-nums">{fmtScore(s.finalScore)}</td>
                  </tr>
                ))}
                {students.length === 0 && <tr><td colSpan={c.members.length + 5} className="text-center">Đề tài chưa có sinh viên được duyệt.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <p className="text-[13px] text-on-surface-variant print:text-black">{data.formula} Ô "—" là phần chưa có điểm.</p>

      <footer className="grid grid-cols-2 gap-8 pt-10 text-center text-[15px]">
        <div><p className="font-semibold">Thư ký</p><p className="pt-16">{secretary?.fullName || ""}</p></div>
        <div><p className="font-semibold">Chủ tịch hội đồng</p><p className="pt-16">{chair?.fullName || ""}</p></div>
      </footer>
    </article>
  );
}
