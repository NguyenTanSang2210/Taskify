import api from "../api";

// P5-B5: nguyện vọng đề tài (sinh viên) và xếp đề tài tự động (quản trị khoa)
export const preferenceApi = {
  mine: async () => (await api.get("/preferences/mine")).data,
  submit: async (workspaceId, topicIds) => (await api.put("/preferences", { workspaceId, topicIds })).data,
  summary: async (workspaceId) => (await api.get("/preferences/summary", { params: { workspaceId } })).data,
  allocate: async (workspaceId) => (await api.post("/preferences/allocate", null, { params: { workspaceId } })).data,
};

/** Nguyện vọng đã chọn (bỏ ô trống), theo thứ tự; lỗi nếu trống hết hoặc trùng. */
export function preferencePayload(choices) {
  const ids = choices.filter(Boolean).map(Number);
  if (ids.length === 0) return { error: "Chọn ít nhất nguyện vọng 1." };
  if (new Set(ids).size !== ids.length) return { error: "Mỗi đề tài chỉ chọn một lần." };
  return { topicIds: ids };
}
