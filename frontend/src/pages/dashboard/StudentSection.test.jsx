import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StudentSection from "./StudentSection";

vi.mock("../../context/AuthContext", () => ({ useAuth: () => ({ user: { id: 4, fullName: "Sinh viên Demo" } }) }));
vi.mock("../../api/milestoneApi", () => ({
  milestoneApi: {
    board: vi.fn(async () => ({
      milestones: [
        { id: 1, title: "Đề cương", description: "Phạm vi và kế hoạch", deadline: "2026-01-10T23:59:00", weight: 20 },
        { id: 2, title: "Báo cáo giữa kỳ", description: "Bản demo đặt lịch", deadline: "2099-12-23T23:59:00", weight: 30 },
      ],
      students: [{ studentId: 4, cells: [
        { milestoneId: 1, submittedAt: "2026-01-09T10:00:00", late: false, score: 8.5, feedback: "Phạm vi rõ" },
        { milestoneId: 2, submittedAt: null, late: false, score: null, feedback: null },
      ], weightedScore: 8.5, complete: false }],
    })),
  },
}));
vi.mock("../../api/progressApi", () => ({
  progressApi: {
    listByStudent: vi.fn(async () => [
      { id: 7, title: "Viết chương 3", status: "IN_PROGRESS", deadline: null, createdAt: "2026-01-01T00:00:00", lecturerComment: "Bổ sung bảng lịch sử điều trị" },
      { id: 8, title: "Xong khảo sát", status: "DONE", createdAt: "2026-01-01T00:00:00" },
    ]),
  },
}));

const approved = {
  registration: { topicId: 1, topicTitle: "Quản lý phòng khám", lecturerName: "TS. Lê Thu Hà", status: "APPROVED", score: null },
  progress: { total: 2, todo: 0, inProgress: 1, done: 1, percent: 50 },
  upcomingMilestones: [],
};

const renderIt = (stats) => render(<MemoryRouter><StudentSection stats={stats} /></MemoryRouter>);

describe("Tổng quan sinh viên (P5-A3)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chưa đăng ký: mời tìm đề tài", () => {
    renderIt({ registration: null, progress: {}, upcomingMilestones: [] });
    expect(screen.getByText("Bạn chưa đăng ký đề tài")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tìm đề tài" })).toHaveAttribute("href", "/topics");
  });

  it("chờ duyệt: hiện trạng thái, chưa tải mốc", () => {
    renderIt({ ...approved, registration: { ...approved.registration, status: "PENDING" } });
    expect(screen.getByText("Chờ duyệt")).toBeInTheDocument();
    expect(screen.queryByText("Lộ trình đồ án")).toBeNull();
  });

  it("đã duyệt: lộ trình mở ở mốc tiếp theo, bấm mốc khác để xem nhận xét", async () => {
    renderIt(approved);
    expect(await screen.findByRole("button", { name: /Báo cáo giữa kỳ/, pressed: true })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nộp bài" })).toHaveAttribute("href", "/progress-detail?milestoneId=2");
    fireEvent.click(screen.getByRole("button", { name: /Đề cương/ }));
    expect(screen.getByText(/Phạm vi rõ/)).toBeInTheDocument();
    expect(screen.getByText("Viết chương 3")).toBeInTheDocument();
    expect(screen.queryByText("Xong khảo sát")).toBeNull();
    expect(screen.getByText("Bổ sung bảng lịch sử điều trị")).toBeInTheDocument();
    expect(screen.getByText("8,5, chưa chấm đủ")).toBeInTheDocument();
  });
});
