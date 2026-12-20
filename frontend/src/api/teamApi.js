import api from "../api";

// P5-B1: nhóm sinh viên trong đợt đăng ký theo nhóm
export const teamApi = {
  mine: async () => (await api.get("/teams/mine")).data,
  create: async (workspaceId, name) => (await api.post("/teams", { workspaceId, name })).data,
  invite: async (teamId, studentCode) => (await api.post(`/teams/${teamId}/invitations`, { studentCode })).data,
  accept: async (invitationId) => (await api.post(`/teams/invitations/${invitationId}/accept`)).data,
  decline: async (invitationId) => {
    await api.post(`/teams/invitations/${invitationId}/decline`);
  },
  // Tự rời nhóm (studentId là mình) hoặc nhóm trưởng mời thành viên ra; trả null khi nhóm giải tán
  removeMember: async (teamId, studentId) => (await api.delete(`/teams/${teamId}/members/${studentId}`)).data || null,
};
