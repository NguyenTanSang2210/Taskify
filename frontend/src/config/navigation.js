// Menu bên trái theo vai trò (dữ liệu thay cho ~15 khối NavLink lặp lại trong App.jsx — P3-11)
export const DASHBOARD_ITEM = { to: "/dashboard", icon: "dashboard", label: "Tổng quan" };

export const ROLE_SECTIONS = {
  STUDENT: {
    title: "Sinh viên",
    items: [
      { to: "/progress", icon: "view_kanban", label: "Tiến độ" },
      { to: "/project-space", icon: "tactic", label: "Nộp bài và mốc" },
      { to: "/topics", icon: "menu_book", label: "Tìm đề tài" },
      { to: "/my-team", icon: "group", label: "Nhóm đồ án" },
      { to: "/my-registrations", icon: "verified", label: "Đăng ký của tôi" },
      { to: "/calendar", icon: "calendar_month", label: "Lịch" },
      { to: "/project-chat", icon: "chat_bubble", label: "Nhắn tin với giảng viên" },
      { to: "/discussion", icon: "forum", label: "Thảo luận" },
    ],
  },
  LECTURER: {
    title: "Giảng viên",
    items: [
      { to: "/lecturer", icon: "rule", label: "Duyệt đăng ký" },
      { to: "/lecturer-progress", icon: "rate_review", label: "Nhận xét tiến độ" },
      { to: "/project-space", icon: "tactic", label: "Mốc và chấm điểm" },
      { to: "/defense", icon: "groups", label: "Bảo vệ đồ án" },
      { to: "/lecturer-topics", icon: "folder_open", label: "Đề tài của tôi" },
      { to: "/calendar", icon: "calendar_month", label: "Lịch" },
      { to: "/project-chat", icon: "chat_bubble", label: "Nhắn tin với sinh viên" },
      { to: "/discussion", icon: "forum", label: "Thảo luận" },
    ],
  },
  ADMIN: {
    title: "Quản trị",
    items: [
      { to: "/admin", icon: "shield_person", label: "Quản trị hệ thống", end: true },
      { to: "/admin/roles", icon: "admin_panel_settings", label: "Vai trò & quyền hạn" },
      { to: "/admin/audit", icon: "history", label: "Nhật ký hệ thống" },
    ],
  },
  DEPARTMENT_ADMIN: {
    title: "Quản trị khoa",
    items: [{ to: "/department-admin", icon: "account_tree", label: "Quản trị khoa" }],
  },
};

export const NOTIFICATIONS_ITEM = { to: "/notifications", icon: "notifications", label: "Thông báo" };

export const PROFILE_ITEM = { to: "/profile", icon: "account_circle", label: "Hồ sơ của tôi" };

export const PORTAL_TITLES = {
  STUDENT: "Sinh viên",
  LECTURER: "Giảng viên",
  DEPARTMENT_ADMIN: "Quản trị khoa",
  ADMIN: "Quản trị hệ thống",
};
