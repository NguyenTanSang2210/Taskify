import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defenseApi, memberError } from "../api/defenseApi";
import DefensePage from "./DefensePage";
import DefenseMinutesPage from "./DefenseMinutesPage";

vi.mock("../api/defenseApi", async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, defenseApi: { mine: vi.fn(), score: vi.fn(async () => ({})), minutes: vi.fn() } };
});

const assignment = {
  defenseTopicId: 7, committeeId: 3, committeeName: "Hội đồng 1", location: "A1.203", defenseAt: "2027-01-05T08:00:00", slotAt: null,
  topicId: 1, topicTitle: "Hệ thống đặt lịch", supervisorName: "Cô Lan", council: true, reviewer: true, canScore: true,
  students: [{ studentId: 4, fullName: "Trần An", studentCode: "SV1", councilScore: 8, councilComment: "Tốt", reviewerScore: null, reviewerComment: null }],
};

describe("Bảo vệ đồ án (P5-B4)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("giảng viên vừa ở hội đồng vừa phản biện: chấm từng phần, chặn điểm ngoài 0–10", async () => {
    defenseApi.mine.mockResolvedValue([assignment]);
    render(<MemoryRouter><DefensePage /></MemoryRouter>);
    expect(await screen.findByText("1 lượt chấm còn chờ bạn")).toBeInTheDocument();
    const reviewerInput = screen.getByLabelText("Điểm phản biện");
    fireEvent.change(reviewerInput, { target: { value: "11" } });
    const form = reviewerInput.closest("form");
    await act(async () => fireEvent.submit(form));
    expect(defenseApi.score).not.toHaveBeenCalled();
    fireEvent.change(reviewerInput, { target: { value: "7,5" } });
    await act(async () => fireEvent.submit(form));
    await waitFor(() => expect(defenseApi.score).toHaveBeenCalledWith(7, 4, { kind: "REVIEWER", score: 7.5, comment: "" }));
  });

  it("biên bản hiện điểm từng thành viên, điểm tổng hợp và công thức", async () => {
    defenseApi.minutes.mockResolvedValue({
      workspaceName: "Đồ án 2027", departmentName: "Khoa CNTT", formula: "Điểm tổng hợp = trung bình các phần đã có.",
      committee: { id: 3, name: "Hội đồng 1", location: "A1", defenseAt: null, members: [
        { lecturerId: 1, fullName: "Thầy Bình", role: "CHAIR", roleLabel: "Chủ tịch" }, { lecturerId: 2, fullName: "Cô Hà", role: "SECRETARY", roleLabel: "Thư ký" }] },
      topics: [{ topic: { defenseTopicId: 7, topicTitle: "Hệ thống đặt lịch", supervisorName: "Cô Lan", reviewerName: "Thầy Nam" },
        students: [{ studentId: 4, fullName: "Trần An", studentCode: "SV1", supervisorScore: 8, reviewerScore: 7, councilAverage: 8.25, finalScore: 7.75,
          councilScores: [{ lecturerId: 1, score: 8.5 }, { lecturerId: 2, score: 8 }] }] }],
    });
    render(<MemoryRouter initialEntries={["/defense/minutes/3"]}><Routes><Route path="/defense/minutes/:id" element={<DefenseMinutesPage />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading", { name: "Biên bản chấm bảo vệ đồ án" })).toBeInTheDocument();
    expect(screen.getByText("7,75")).toBeInTheDocument();
    expect(screen.getByText("8,25")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "In biên bản" })).toBeInTheDocument();
    expect(defenseApi.minutes).toHaveBeenCalledWith("3");
  });

  it("kiểm tra thành viên hội đồng trước khi gửi", () => {
    const three = [{ lecturerId: "1", role: "CHAIR" }, { lecturerId: "2", role: "SECRETARY" }, { lecturerId: "3", role: "MEMBER" }];
    expect(memberError(three)).toBeNull();
    expect(memberError(three.slice(0, 2))).toMatch("từ 3 đến 7");
    expect(memberError([...three.slice(0, 2), { lecturerId: "2", role: "MEMBER" }])).toMatch("một vai trò");
    expect(memberError([{ ...three[0] }, { lecturerId: "2", role: "MEMBER" }, three[2]])).toMatch("một chủ tịch và một thư ký");
  });
});
