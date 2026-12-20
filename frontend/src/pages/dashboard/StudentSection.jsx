import { Link } from "react-router-dom";
import MilestoneTrack from "../../components/MilestoneTrack";
import { EmptyState, ErrorState } from "../../components/PageState";
import StatusChip from "../../components/ui/StatusChip";
import { SkeletonBlock } from "../../components/ui/Skeleton";
import { useAuth } from "../../context/AuthContext";
import { PROGRESS_STATUS, statusLabel } from "../../constants/status";
import { daysUntil, nextMilestoneIndex } from "../projectSpace/milestoneUtils";
import { fmtDate } from "./charts";
import useStudentWork from "./useStudentWork";

const REG_STATUS = { PENDING: ["Chờ duyệt", "warning"], APPROVED: ["Đã được duyệt", "success"], REJECTED: ["Bị từ chối", "danger"] };
const card = "bg-card border border-outline-variant/60 rounded-2xl p-6";
const linkBtn = "inline-flex items-center min-h-11 px-4 rounded-xl font-semibold text-[15px]";

function dueTone(r) {
  const d = daysUntil(r.deadline);
  if (d == null) return ["neutral", statusLabel(PROGRESS_STATUS, r.status)];
  if (d < 0) return ["danger", `Quá hạn ${-d} ngày`];
  if (d <= 3) return ["warning", d === 0 ? "Hạn hôm nay" : `Còn ${d} ngày`];
  return ["neutral", `Hạn ${new Date(r.deadline).toLocaleDateString("vi-VN")}`];
}

/** P5-A3 — Tổng quan sinh viên: việc nên làm tiếp, lộ trình mốc, việc trong tuần, nhận xét mới nhất. */
export default function StudentSection({ stats }) {
  const { user } = useAuth();
  const reg = stats.registration;
  const approved = reg?.status === "APPROVED";
  const work = useStudentWork(approved ? user?.id : null, approved ? reg.topicId : null);

  if (!reg) {
    return (
      <EmptyState icon="menu_book" title="Bạn chưa đăng ký đề tài"
        action={<Link to="/topics" className={`${linkBtn} bg-primary text-on-primary`}>Tìm đề tài</Link>}>
        Chọn một đề tài trong đợt mà lớp bạn tham gia. Giảng viên duyệt xong, lộ trình các mốc sẽ hiện ở đây.
      </EmptyState>
    );
  }

  const [regLabel, regTone] = REG_STATUS[reg.status] || [reg.status, "neutral"];
  const topicLine = (
    <p className="text-[15px] text-on-surface-variant">
      {reg.topicTitle}{reg.lecturerName ? `, giảng viên hướng dẫn ${reg.lecturerName}` : ""}
    </p>
  );

  if (!approved) {
    return (
      <section className={card} aria-label="Đề tài của tôi">
        <div className="flex flex-wrap items-center gap-3 mb-2">
          <h2 className="text-xl font-semibold">Đề tài của tôi</h2>
          <StatusChip tone={regTone}>{regLabel}</StatusChip>
        </div>
        {topicLine}
        <p className="mt-3 text-[15px]">
          {reg.status === "PENDING" ? "Giảng viên chưa duyệt đăng ký. Bạn sẽ nhận thông báo khi có kết quả." : "Bạn có thể chọn đề tài khác trong danh sách."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/my-registrations" className={`${linkBtn} border border-outline-variant`}>Xem đăng ký của tôi</Link>
          {reg.status === "REJECTED" && <Link to="/topics" className={`${linkBtn} bg-primary text-on-primary`}>Tìm đề tài khác</Link>}
        </div>
      </section>
    );
  }

  const next = nextMilestoneIndex(work.milestones, work.cells);
  const p = stats.progress || {};
  const total = p.total || 0;
  const pct = (v) => (total ? `${(v / total) * 100}%` : "0%");

  return (
    <div className="space-y-6">
      <section className={card} aria-labelledby="lo-trinh">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2 id="lo-trinh" className="text-xl font-semibold">Lộ trình đồ án</h2>
          {topicLine}
        </div>
        {work.error ? <ErrorState message={work.error} onRetry={work.reload} />
          : work.loading ? <SkeletonBlock lines={2} label="Đang tải các mốc" />
          : work.milestones.length === 0 ? (
            <p className="text-[15px] text-on-surface-variant">Giảng viên chưa tạo mốc nào cho đề tài. Các mốc sẽ hiện ở đây khi có.</p>
          ) : (
            <MilestoneTrack milestones={work.milestones} cells={work.cells} initialIndex={next}
              renderAction={(m, cell, stage) => stage.key === "graded" ? null : (
                <Link to={`/progress-detail?milestoneId=${m.id}`}
                  className={`${linkBtn} ${stage.key === "submitted" ? "border border-outline-variant" : "bg-primary text-on-primary"}`}>
                  {cell.submittedAt ? "Nộp lại" : "Nộp bài"}
                </Link>
              )} />
          )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={`${card} flex flex-col gap-4`} aria-labelledby="viec-tuan">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="viec-tuan" className="text-xl font-semibold">Việc cần làm</h2>
            <Link to="/progress" className="text-[15px] font-semibold text-primary hover:underline">Mở bảng tiến độ</Link>
          </div>
          <div className="flex h-2.5 rounded-full overflow-hidden bg-surface-container-high" role="img"
            aria-label={`${p.done ?? 0} xong, ${p.inProgress ?? 0} đang làm, ${p.todo ?? 0} chưa làm`}>
            <span className="bg-success" style={{ width: pct(p.done ?? 0) }}></span>
            <span className="bg-primary" style={{ width: pct(p.inProgress ?? 0) }}></span>
          </div>
          <p className="text-[15px] text-on-surface-variant">
            {total ? `${p.done ?? 0} xong, ${p.inProgress ?? 0} đang làm, ${p.todo ?? 0} chưa làm trong ${total} việc.` : "Chưa có việc nào. Thêm việc ở bảng tiến độ để giảng viên theo dõi."}
          </p>
          {work.openTasks.length > 0 && (
            <ul className="divide-y divide-outline-variant/40">
              {work.openTasks.map((r) => {
                const [tone, label] = dueTone(r);
                return (
                  <li key={r.id} className="py-3 flex items-start justify-between gap-3">
                    <span className="text-[15px]">{r.title}</span>
                    <StatusChip tone={tone}>{label}</StatusChip>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className={`${card} flex flex-col gap-4`} aria-labelledby="nhan-xet">
          <h2 id="nhan-xet" className="text-xl font-semibold">Nhận xét mới nhất</h2>
          {work.latestFeedback ? (
            <>
              <blockquote className="rounded-xl bg-primary-container/60 p-4 text-[15px] text-on-surface whitespace-pre-wrap">{work.latestFeedback.lecturerComment}</blockquote>
              <p className="text-[13px] text-outline">
                {reg.lecturerName || "Giảng viên"}, về "{work.latestFeedback.title}"{work.latestFeedback.commentedAt ? `, ${fmtDate(work.latestFeedback.commentedAt)}` : ""}
              </p>
              <div>
                <Link to="/project-chat" className={`${linkBtn} border border-outline-variant`}>Nhắn tin với giảng viên</Link>
              </div>
            </>
          ) : (
            <p className="text-[15px] text-on-surface-variant">Chưa có nhận xét nào. Nhận xét của giảng viên trên báo cáo tiến độ sẽ hiện ở đây.</p>
          )}
          <div className="mt-auto pt-4 border-t border-outline-variant/40 flex justify-between text-[15px]">
            <span>Điểm theo mốc (tạm tính)</span>
            <strong className="tabular-nums">
              {work.weightedScore != null ? `${String(work.weightedScore).replace(".", ",")}${work.complete ? "" : ", chưa chấm đủ"}` : reg.score != null ? String(reg.score).replace(".", ",") : "Chưa có"}
            </strong>
          </div>
        </section>
      </div>
    </div>
  );
}
