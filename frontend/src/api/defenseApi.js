import api from "../api";

// P5-B4: hội đồng bảo vệ, phản biện, chấm bảo vệ, biên bản, lịch bảo vệ
export const defenseApi = {
  // quản trị khoa
  list: async (workspaceId) => (await api.get("/defense/committees", { params: { workspaceId } })).data,
  create: async (payload) => (await api.post("/defense/committees", payload)).data,
  update: async (id, payload) => (await api.put(`/defense/committees/${id}`, payload)).data,
  remove: async (id) => {
    await api.delete(`/defense/committees/${id}`);
  },
  setMembers: async (id, members) => (await api.put(`/defense/committees/${id}/members`, { members })).data,
  addTopic: async (id, payload) => (await api.post(`/defense/committees/${id}/topics`, payload)).data,
  updateTopic: async (defenseTopicId, payload) => (await api.put(`/defense/topics/${defenseTopicId}`, payload)).data,
  removeTopic: async (defenseTopicId) => (await api.delete(`/defense/topics/${defenseTopicId}`)).data,
  // giảng viên
  mine: async () => (await api.get("/defense/mine")).data,
  score: async (defenseTopicId, studentId, payload) => (await api.put(`/defense/topics/${defenseTopicId}/scores/${studentId}`, payload)).data,
  minutes: async (id) => (await api.get(`/defense/committees/${id}/minutes`)).data,
  // sinh viên
  schedule: async () => (await api.get("/defense/schedule")).data,
};

/** Ngày giờ hiển thị kiểu Việt Nam; rỗng thì "Chưa xếp giờ". */
export const fmtDateTime = (iso) =>
  iso ? new Date(iso).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "Chưa xếp giờ";

export const fmtScore = (v) => (v == null ? "—" : String(v).replace(".", ","));

export const ROLE_OPTIONS = [
  { value: "CHAIR", label: "Chủ tịch" },
  { value: "SECRETARY", label: "Thư ký" },
  { value: "MEMBER", label: "Ủy viên" },
];

/** Kiểm tra danh sách thành viên trước khi gửi (khớp backend): 3–7 người, không trùng, đúng 1 chủ tịch và 1 thư ký. */
export function memberError(rows) {
  const filled = rows.filter((r) => r.lecturerId);
  if (filled.length < 3 || filled.length > 7) return "Hội đồng có từ 3 đến 7 thành viên.";
  if (new Set(filled.map((r) => String(r.lecturerId))).size !== filled.length) return "Một giảng viên chỉ giữ một vai trò trong hội đồng.";
  const count = (role) => filled.filter((r) => r.role === role).length;
  if (count("CHAIR") !== 1 || count("SECRETARY") !== 1) return "Hội đồng cần đúng một chủ tịch và một thư ký.";
  return null;
}
