import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import RequireRole from "../components/RequireRole";
import AppErrorBoundary from "../components/AppErrorBoundary";
import { rememberReturnTo } from "../auth/returnTo";

// P3-11: mỗi trang là một chunk riêng, chỉ tải khi mở (bundle ban đầu nhỏ)
const StudentTopicsPage = lazy(() => import("../pages/StudentTopicPage"));
const StudentProgressPage = lazy(() => import("../pages/StudentProgressPage"));
const StudentMyRegistrationsPage = lazy(() => import("../pages/StudentMyRegistrationsPage"));
const MyTeamPage = lazy(() => import("../pages/MyTeamPage"));
const DefensePage = lazy(() => import("../pages/DefensePage"));
const DefenseMinutesPage = lazy(() => import("../pages/DefenseMinutesPage"));
const DossierPage = lazy(() => import("../pages/DossierPage"));
const StudentProgressDetailPage = lazy(() => import("../pages/StudentProgressDetailPage"));
const LecturerRegistrationsPage = lazy(() => import("../pages/LecturerRegistrationPage"));
const LecturerTopicsPage = lazy(() => import("../pages/LecturerTopicsPage"));
const LecturerProgressPage = lazy(() => import("../pages/LecturerProgressPage"));
const NotificationsPage = lazy(() => import("../pages/NotificationsPage"));
const AdminPage = lazy(() => import("../pages/AdminPage"));
const RoleManagementPage = lazy(() => import("../pages/RoleManagementPage"));
const AuditLogPage = lazy(() => import("../pages/AuditLogPage"));
const DepartmentAdminPage = lazy(() => import("../pages/DepartmentAdminPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const DashboardPage = lazy(() => import("../pages/DashboardPage"));
const ProjectSpacePage = lazy(() => import("../pages/ProjectSpacePage"));
const ProjectChatPage = lazy(() => import("../pages/ProjectChatPage"));
const CalendarPage = lazy(() => import("../pages/CalendarPage"));
const DiscussionPage = lazy(() => import("../pages/DiscussionPage"));
const TopicDetailPage = lazy(() => import("../pages/TopicDetailPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

function PageFallback() {
  return (
    <div className="py-24 flex justify-center" role="status" aria-label="Đang tải trang">
      <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
    </div>
  );
}

/** Mở một trang khi chưa đăng nhập: nhớ trang đó để đăng nhập xong quay lại đúng chỗ. */
function ToLogin() {
  const { pathname, search, hash } = useLocation();
  rememberReturnTo(`${pathname}${search}${hash}`);
  return <Navigate to="/login" replace />;
}

/** Lỗi trong một trang không làm trắng cả ứng dụng; chuyển trang khác thì vẽ lại bình thường. */
function Guarded({ children }) {
  const { pathname } = useLocation();
  return (
    <AppErrorBoundary resetKey={pathname}>
      <Suspense fallback={<PageFallback />}>{children}</Suspense>
    </AppErrorBoundary>
  );
}

const only = (role, page) => <RequireRole role={role}>{page}</RequireRole>;

/** Chưa đăng nhập: chỉ có trang đăng nhập. */
export function PublicRoutes() {
  return (
    <Guarded>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/sso" element={<LoginPage />} />
        <Route path="*" element={<ToLogin />} />
      </Routes>
    </Guarded>
  );
}

export default function AppRoutes({ roleName }) {
  return (
    <Guarded>
      <Routes>
        <Route path="/login" element={<Navigate to="/dashboard" replace />} />
        {/* P5-A2: trang đầu của mọi vai trò là Tổng quan; danh sách đề tài chuyển sang /topics */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/topics" element={<StudentTopicsPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/progress" element={only("STUDENT", <StudentProgressPage />)} />
        <Route path="/my-registrations" element={only("STUDENT", <StudentMyRegistrationsPage />)} />
        <Route path="/my-team" element={only("STUDENT", <MyTeamPage />)} />
        <Route path="/progress-detail" element={only("STUDENT", <StudentProgressDetailPage />)} />
        <Route path="/lecturer" element={only("LECTURER", <LecturerRegistrationsPage />)} />
        <Route path="/lecturer-topics" element={only("LECTURER", <LecturerTopicsPage />)} />
        <Route path="/lecturer-progress" element={only("LECTURER", <LecturerProgressPage />)} />
        <Route path="/defense" element={only("LECTURER", <DefensePage />)} />
        <Route path="/dossier/:topicId" element={only(["STUDENT", "LECTURER", "DEPARTMENT_ADMIN", "ADMIN"], <DossierPage />)} />
        <Route path="/defense/minutes/:id" element={only(["LECTURER", "DEPARTMENT_ADMIN", "ADMIN"], <DefenseMinutesPage />)} />
        <Route path="/notifications" element={only(roleName || "STUDENT", <NotificationsPage />)} />
        <Route
          path="/admin"
          element={only(["ADMIN", "DEPARTMENT_ADMIN"],
            roleName === "DEPARTMENT_ADMIN" ? <Navigate to="/department-admin" replace /> : <AdminPage />)}
        />
        <Route path="/admin/roles" element={only("ADMIN", <RoleManagementPage />)} />
        <Route path="/admin/audit" element={only("ADMIN", <AuditLogPage />)} />
        <Route path="/department-admin" element={only("DEPARTMENT_ADMIN", <DepartmentAdminPage />)} />
        <Route path="/project-space" element={only(["STUDENT", "LECTURER"], <ProjectSpacePage />)} />
        <Route path="/project-chat" element={only(["STUDENT", "LECTURER"], <ProjectChatPage />)} />
        <Route path="/calendar" element={only(["STUDENT", "LECTURER"], <CalendarPage />)} />
        <Route path="/discussion" element={only(["STUDENT", "LECTURER"], <DiscussionPage />)} />
        <Route path="/topics/:id" element={only(roleName || "STUDENT", <TopicDetailPage />)} />
        <Route path="/profile" element={only(roleName || "STUDENT", <ProfilePage />)} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Guarded>
  );
}
