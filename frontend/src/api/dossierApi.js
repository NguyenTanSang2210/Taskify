import api from "../api";

// P5-C5: hồ sơ đồ án của một đề tài (trang in / lưu PDF)
export const dossierApi = {
  get: async (topicId) => (await api.get(`/dossier/${topicId}`)).data,
};
