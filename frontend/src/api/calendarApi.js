import api from "../api";

export const calendarApi = {
  list: async (topicId) => {
    const res = await api.get("/calendar", { params: { topicId } });
    return res.data;
  },
  create: async (payload) => {
    const res = await api.post("/calendar", payload);
    return res.data;
  },
  delete: async (id) => {
    await api.delete(`/calendar/${id}`);
  },
};

// P5-C2: đường dẫn lịch iCal để Google Calendar, Outlook, lịch điện thoại tự đồng bộ
export const calendarFeedApi = {
  status: async () => (await api.get("/calendar/feed-link")).data,
  create: async () => (await api.post("/calendar/feed-link")).data,
  revoke: async () => {
    await api.delete("/calendar/feed-link");
  },
};

/** Đường dẫn đầy đủ từ đường dẫn tương đối backend trả về (cùng tên miền với web). */
export const feedUrl = (path, origin = window.location.origin) => (path ? origin + path : "");
