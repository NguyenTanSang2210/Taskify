import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { teamApi } from "../api/teamApi";
import MyTeamPage from "./MyTeamPage";
import { teamOptionOf, teamPayloadOf, canChangeTeamMode } from "./departmentAdmin/helpers";

vi.mock("../context/AuthContext", () => ({ useAuth: () => ({ user: { id: 4 } }) }));
vi.mock("../api/teamApi", () => ({
  teamApi: { mine: vi.fn(), create: vi.fn(async () => ({})), invite: vi.fn(async () => ({})), accept: vi.fn(async () => ({})), decline: vi.fn(), removeMember: vi.fn() },
}));

const ws = (extra) => ({ workspaceId: 9, workspaceName: "Đồ án 2027", workspaceStatus: "OPEN_REGISTRATION", maxTeamSize: 3, editable: true, team: null, invitations: [], ...extra });
const renderPage = () => render(<MemoryRouter><MyTeamPage /></MemoryRouter>);

describe("Nhóm đồ án (P5-B1)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chưa có nhóm: nhận lời mời hoặc lập nhóm mới", async () => {
    teamApi.mine.mockResolvedValue([ws({ invitations: [{ id: 5, teamName: "Nhóm Mây", leaderName: "An", memberCount: 2 }] })]);
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: "Vào nhóm" }));
    await waitFor(() => expect(teamApi.accept).toHaveBeenCalledWith(5));

    fireEvent.change(screen.getByLabelText("Tên nhóm"), { target: { value: "  Nhóm Gió " } });
    fireEvent.click(screen.getByRole("button", { name: "Lập nhóm" }));
    await waitFor(() => expect(teamApi.create).toHaveBeenCalledWith(9, "Nhóm Gió"));
  });

  it("nhóm trưởng mời bằng mã sinh viên; nhóm đã đăng ký thì khóa đổi thành viên", async () => {
    const team = { id: 3, name: "Nhóm Mây", leaderId: 4, locked: false,
      members: [{ studentId: 4, fullName: "An", studentCode: "SV1", leader: true }], invitations: [] };
    teamApi.mine.mockResolvedValue([ws({ team })]);
    const { unmount } = renderPage();
    fireEvent.change(await screen.findByLabelText("Mời bằng mã sinh viên"), { target: { value: "SV2" } });
    fireEvent.click(screen.getByRole("button", { name: "Gửi lời mời" }));
    await waitFor(() => expect(teamApi.invite).toHaveBeenCalledWith(3, "SV2"));
    unmount();

    teamApi.mine.mockResolvedValue([ws({ team: { ...team, locked: true } })]);
    renderPage();
    expect(await screen.findByText("Đã đăng ký đề tài")).toBeInTheDocument();
    expect(screen.queryByLabelText("Mời bằng mã sinh viên")).toBeNull();
    expect(screen.queryByRole("button", { name: "Giải tán nhóm" })).toBeNull();
  });

  it("đợt không đăng ký theo nhóm thì báo rõ", async () => {
    teamApi.mine.mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText("Đợt của bạn không đăng ký theo nhóm")).toBeInTheDocument();
  });

  it("lựa chọn cách đăng ký của đợt đổi qua lại với dữ liệu gửi backend", () => {
    expect(teamOptionOf({ teamMode: "TEAM", maxTeamSize: 4 })).toBe("TEAM:4");
    expect(teamOptionOf({ teamMode: "INDIVIDUAL" })).toBe("INDIVIDUAL");
    expect(teamPayloadOf("TEAM:2")).toEqual({ teamMode: "TEAM", maxTeamSize: 2 });
    expect(teamPayloadOf("INDIVIDUAL")).toEqual({ teamMode: "INDIVIDUAL" });
    expect(canChangeTeamMode("OPEN_TOPIC")).toBe(true);
    expect(canChangeTeamMode("OPEN_REGISTRATION")).toBe(false);
  });
});
