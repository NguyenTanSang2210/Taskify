import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import LecturerQueue from "./LecturerQueue";

const old = new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString();
vi.mock("../../api/dashboardApi", () => ({
  dashboardApi: {
    getLecturerQueue: vi.fn(async () => ({
      registrationCount: 1, submissionCount: 7, reportCount: 0,
      registrations: [{ kind: "REGISTRATION", id: 3, topicId: 9, topicTitle: "Chatbot tuyển sinh", studentId: 5, studentName: "Đỗ Hải Nam", studentCode: "SV5", title: "Chatbot tuyển sinh", at: new Date().toISOString() }],
      submissions: Array.from({ length: 7 }, (_, i) => ({ kind: "SUBMISSION", id: 10 + i, topicId: 1, topicTitle: "Phòng khám", studentId: 20 + i, studentName: `SV ${i}`, studentCode: `M${i}`, title: "Giữa kỳ", at: old })),
      reports: [],
    })),
  },
}));

describe("Hàng đợi giảng viên (P5-B2)", () => {
  it("ba nhóm việc, liên kết tới đúng trang, đánh dấu việc chờ lâu", async () => {
    render(<MemoryRouter><LecturerQueue /></MemoryRouter>);
    const subs = await screen.findByRole("region", { name: "Bài nộp chờ chấm: 7" });
    expect(within(subs).getAllByRole("link")).toHaveLength(5);
    expect(within(subs).getAllByRole("link")[0]).toHaveAttribute("href", "/project-space?topicId=1");
    expect(within(subs).getAllByText("Chờ 5 ngày")[0]).toBeInTheDocument();
    expect(within(subs).getByText("Còn 2 việc khác.")).toBeInTheDocument();
    const regs = screen.getByRole("region", { name: "Đăng ký chờ duyệt: 1" });
    expect(within(regs).getByRole("link")).toHaveAttribute("href", "/lecturer");
    expect(within(regs).getByText("Hôm nay")).toBeInTheDocument();
    expect(screen.getByText("Mọi báo cáo đều đã có nhận xét.")).toBeInTheDocument();
  });
});
