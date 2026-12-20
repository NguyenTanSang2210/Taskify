import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { dashboardApi } from "../../api/dashboardApi";
import { ErrorState } from "../../components/PageState";
import StatusChip from "../../components/ui/StatusChip";
import { SkeletonBlock } from "../../components/ui/Skeleton";
import useLoadEffect from "../../hooks/useLoadEffect";
import { daysUntil } from "../projectSpace/milestoneUtils";

/** "đã chờ N ngày" tính từ lúc sinh viên gửi; ≥ 3 ngày tô hổ phách. */
function waited(at) {
  const d = at ? -daysUntil(at) : null;
  if (d == null) return null;
  if (d <= 0) return ["neutral", "Hôm nay"];
  return [d >= 3 ? "warning" : "neutral", `Chờ ${d} ngày`];
}

const GROUPS = [
  { key: "submissions", count: "submissionCount", title: "Bài nộp chờ chấm", empty: "Không có bài nộp nào chờ chấm.",
    to: (i) => `/project-space?topicId=${i.topicId}`, line: (i) => `${i.title}, ${i.topicTitle}` },
  { key: "registrations", count: "registrationCount", title: "Đăng ký chờ duyệt", empty: "Không có đăng ký nào chờ duyệt.",
    to: () => "/lecturer", line: (i) => i.topicTitle },
  { key: "reports", count: "reportCount", title: "Báo cáo chưa nhận xét", empty: "Mọi báo cáo đều đã có nhận xét.",
    to: (i) => `/lecturer-progress?topicId=${i.topicId}`, line: (i) => `${i.title}, ${i.topicTitle}` },
];
const SHOW = 5;

/** P5-B2 — hàng đợi việc của giảng viên gộp mọi đề tài, việc chờ lâu nhất trước. */
export default function LecturerQueue() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const load = useCallback(async () => {
    try {
      setData(await dashboardApi.getLecturerQueue());
      setError(null);
    } catch (e) {
      setError(e.message || "Không tải được việc cần xử lý.");
    }
  }, []);
  useLoadEffect(load);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <SkeletonBlock lines={4} label="Đang tải việc cần xử lý" />;

  return (
    <section aria-labelledby="hang-doi" className="space-y-4">
      <h2 id="hang-doi" className="text-xl font-semibold">Việc cần xử lý</h2>
      <div className="grid gap-4 lg:grid-cols-3">
        {GROUPS.map((g) => {
          const items = data[g.key] || [];
          const total = data[g.count] ?? items.length;
          return (
            <section key={g.key} aria-label={`${g.title}: ${total}`} className="bg-card border border-outline-variant/60 rounded-2xl p-5 flex flex-col gap-3">
              <h3 className="flex items-center justify-between gap-2 text-[15px] font-semibold">
                {g.title}
                <StatusChip tone={total ? "warning" : "success"}>{total}</StatusChip>
              </h3>
              {items.length === 0 ? (
                <p className="text-[15px] text-on-surface-variant">{g.empty}</p>
              ) : (
                <ul className="divide-y divide-outline-variant/40 -my-1">
                  {items.slice(0, SHOW).map((i) => {
                    const w = waited(i.at);
                    return (
                      <li key={`${i.kind}-${i.id}-${i.studentId}`}>
                        <Link to={g.to(i)} className="flex items-start justify-between gap-3 py-2.5 rounded-lg hover:bg-surface-container-low -mx-2 px-2">
                          <span className="min-w-0">
                            <span className="block text-[15px] font-semibold">{i.studentName} <span className="font-normal text-outline text-[13px]">{i.studentCode}</span></span>
                            <span className="block text-[13px] text-on-surface-variant truncate">{g.line(i)}</span>
                          </span>
                          {w && <StatusChip tone={w[0]}>{w[1]}</StatusChip>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
              {total > SHOW && <p className="text-[13px] text-outline">Còn {total - SHOW} việc khác.</p>}
            </section>
          );
        })}
      </div>
    </section>
  );
}
