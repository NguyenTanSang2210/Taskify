import { useCallback, useState } from "react";
import { milestoneApi } from "../../api/milestoneApi";
import { progressApi } from "../../api/progressApi";
import useLoadEffect from "../../hooks/useLoadEffect";

const byDeadline = (a, b) => (a.deadline ? new Date(a.deadline) : Infinity) - (b.deadline ? new Date(b.deadline) : Infinity);

/**
 * P5-A3 — dữ liệu Tổng quan sinh viên cho đề tài đã được duyệt: bảng mốc (của chính SV) + báo cáo tiến độ.
 * Trả về { loading, error, milestones, cells, weightedScore, complete, openTasks, latestFeedback, reload }.
 */
export default function useStudentWork(studentId, topicId) {
  const [state, setState] = useState({ loading: Boolean(topicId), error: null, board: null, reports: [] });

  const load = useCallback(async () => {
    if (!studentId || !topicId) return;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const [board, reports] = await Promise.all([
        milestoneApi.board(topicId),
        progressApi.listByStudent(studentId, topicId),
      ]);
      setState({ loading: false, error: null, board, reports: reports || [] });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message || "Không tải được mốc và tiến độ." }));
    }
  }, [studentId, topicId]);
  useLoadEffect(load);

  const row = state.board?.students?.[0];
  const reports = state.reports;
  return {
    loading: state.loading,
    error: state.error,
    reload: load,
    milestones: state.board?.milestones || [],
    cells: row?.cells || [],
    weightedScore: row?.weightedScore ?? null,
    complete: row?.complete ?? false,
    openTasks: reports.filter((r) => r.status !== "DONE").sort(byDeadline).slice(0, 4),
    latestFeedback: reports
      .filter((r) => r.lecturerComment)
      .sort((a, b) => new Date(b.commentedAt || b.createdAt) - new Date(a.commentedAt || a.createdAt))[0] || null,
  };
}
