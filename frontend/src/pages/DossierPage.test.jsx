import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { dossierApi } from "../api/dossierApi";
import DossierPage from "./DossierPage";

vi.mock("../api/dossierApi", () => ({ dossierApi: { get: vi.fn() } }));

const base = {
  generatedAt: "2026-12-20T10:00:00", generatedBy: "Cô Lan",
  topic: { id: 1, title: "Hệ thống đặt lịch", description: "Mô tả", status: "FULL", workspaceName: "Đợt 1", departmentName: "Khoa CNTT", supervisorName: "Cô Lan", teamName: "Nhóm Mây" },
  students: [{ id: 4, fullName: "Trần An", studentCode: "SV1", className: "CNTT1", supervisorScore: 8.5, supervisorFeedback: "Tốt" }],
  milestones: { milestones: [{ id: 9, title: "Đề cương", deadline: "2027-01-10T23:59:00", weight: 30 }], weightTotal: 30, canGrade: false,
    students: [{ studentId: 4, fullName: "Trần An", cells: [{ milestoneId: 9, submittedAt: "2027-01-11T08:00:00", late: true, score: 7 }], weightedScore: 7, complete: true }] },
  reports: [{ id: 2, title: "Tuần 1", studentName: "Trần An", createdAt: "2027-01-02T09:00:00", status: "DONE", milestoneTitle: "Đề cương", lecturerComment: "Ổn" }],
  defense: { committeeName: "Hội đồng 1", location: "A1.203", defenseAt: "2027-01-15T08:00:00", slotAt: null, reviewerName: "Thầy Bình",
    members: [{ lecturerId: 1, fullName: "Thầy Hùng", role: "CHAIR", roleLabel: "Chủ tịch" }], formula: "Điểm tổng hợp = trung bình.",
    students: [{ studentId: 4, fullName: "Trần An", supervisorScore: 8.5, reviewerScore: 8, councilAverage: 9, finalScore: 8.5 }] },
  defenseScoresHidden: false,
};

const show = () => render(<MemoryRouter initialEntries={["/dossier/1"]}><Routes><Route path="/dossier/:topicId" element={<DossierPage />} /></Routes></MemoryRouter>);

describe("Hồ sơ đồ án (P5-C5)", () => {
  it("gom đủ các phần và có nút in", async () => {
    dossierApi.get.mockResolvedValueOnce(base);
    show();
    expect(await screen.findByRole("heading", { name: "Hồ sơ đồ án" })).toBeInTheDocument();
    expect(dossierApi.get).toHaveBeenCalledWith("1");
    expect(screen.getByText("Nhóm Mây")).toBeInTheDocument();
    expect(screen.getByText("nộp trễ")).toBeInTheDocument();
    expect(screen.getByText("Nhận xét: Ổn")).toBeInTheDocument();
    expect(screen.getByText("Phản biện: Thầy Bình")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /In \/ lưu PDF/ })).toBeInTheDocument();
  });

  it("sinh viên chưa thấy điểm bảo vệ trước khi đợt kết thúc", async () => {
    dossierApi.get.mockResolvedValueOnce({ ...base, defense: { ...base.defense, students: [] }, defenseScoresHidden: true });
    show();
    expect(await screen.findByText("Điểm bảo vệ hiện ở đây khi đợt đồ án kết thúc.")).toBeInTheDocument();
    expect(screen.queryByText("TB hội đồng")).not.toBeInTheDocument();
  });
});
