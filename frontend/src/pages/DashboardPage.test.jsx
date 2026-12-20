import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import DashboardPage from "./DashboardPage";

let role = "LECTURER";
vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: { id: 3, fullName: "Lê Thu Hà", role } }) }));
vi.mock("../api/dashboardApi", () => ({
  dashboardApi: {
    getLecturerStats: vi.fn(async () => ({ myTopics: 2, approvedStudents: 5, pendingRegistrations: 2, uncommentedReports: 1, silentStudents: [], upcomingMilestones: [] })),
    getStudentStats: vi.fn(async () => ({ registration: null, progress: {}, upcomingMilestones: [] })),
    getLecturerQueue: vi.fn(async () => ({ registrationCount: 0, submissionCount: 0, reportCount: 0, registrations: [], submissions: [], reports: [] })),
  },
}));

describe("Tổng quan (P5-A3)", () => {
  it("giảng viên: câu mở đầu đếm việc đang chờ, không còn khối chào lớn", async () => {
    role = "LECTURER";
    render(<MemoryRouter><DashboardPage /></MemoryRouter>);
    expect(await screen.findByRole("heading", { level: 1, name: /Hà\. Có 3 việc đang chờ bạn/ })).toBeInTheDocument();
    expect(screen.queryByText(/trung tâm điều khiển học thuật/)).toBeNull();
  });

  it("sinh viên chưa có đề tài: mời chọn đề tài", async () => {
    role = "STUDENT";
    render(<MemoryRouter><DashboardPage /></MemoryRouter>);
    expect(await screen.findByRole("heading", { level: 1, name: /Bắt đầu bằng việc chọn một đề tài/ })).toBeInTheDocument();
  });
});
