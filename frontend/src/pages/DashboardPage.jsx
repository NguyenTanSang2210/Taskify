import { useCallback, useState } from 'react';
import { dashboardApi } from '../api/dashboardApi';
import InlineNotice from '../components/InlineNotice';
import { SkeletonBlock } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import useLoadEffect from '../hooks/useLoadEffect';
import LecturerSection from './dashboard/LecturerSection';
import OverviewSection from './dashboard/OverviewSection';
import StudentSection from './dashboard/StudentSection';
import { daysUntil } from './projectSpace/milestoneUtils';

const ROLE_SUBTITLES = {
    ADMIN: 'Số liệu toàn hệ thống',
    DEPARTMENT_ADMIN: 'Số liệu của khoa',
    LECTURER: 'Việc cần xử lý với sinh viên bạn hướng dẫn',
    STUDENT: 'Đồ án của bạn',
};

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Chào buổi sáng';
    if (hour < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
};

/** Tên gọi: chữ cuối của họ tên tiếng Việt ("Trần Minh Khang" → "Khang"). */
const givenName = (fullName) => (fullName || '').trim().split(/\s+/).pop() || 'bạn';

/** Câu mở đầu trả lời "tôi cần làm gì tiếp" (P5-A3). */
function headline(roleName, stats) {
    if (roleName === 'STUDENT') {
        const m = stats?.upcomingMilestones?.[0];
        if (!stats?.registration) return 'Bắt đầu bằng việc chọn một đề tài';
        if (stats.registration.status === 'PENDING') return 'Đăng ký đề tài đang chờ giảng viên duyệt';
        if (m) {
            const d = daysUntil(m.deadline);
            if (d != null && d >= 0) return d === 0 ? `Hôm nay là hạn ${m.title.toLowerCase()}` : `Còn ${d} ngày tới hạn ${m.title.toLowerCase()}`;
        }
        return 'Không có mốc nào sắp tới hạn';
    }
    if (roleName === 'LECTURER' && stats) {
        const todo = (stats.pendingRegistrations ?? 0) + (stats.uncommentedReports ?? 0);
        return todo ? `Có ${todo} việc đang chờ bạn` : 'Không có việc nào đang chờ bạn';
    }
    return null;
}

/** Trang tổng quan theo vai trò (P4-01, giao diện mới P5-A3): mở bằng việc cần làm tiếp, không còn khối chào lớn và lối tắt lặp menu. */
export default function DashboardPage() {
    const { user } = useAuth();
    const roleName = typeof user?.role === 'object' && user?.role ? user.role.name : user?.role;
    const personal = roleName === 'LECTURER' || roleName === 'STUDENT';

    const [stats, setStats] = useState(null);
    const [error, setError] = useState(null);

    const load = useCallback(async () => {
        if (!personal) return;
        try {
            setStats(roleName === 'LECTURER' ? await dashboardApi.getLecturerStats() : await dashboardApi.getStudentStats());
        } catch (e) {
            setError(e.message || 'Không thể tải dữ liệu thống kê');
        }
    }, [personal, roleName]);
    useLoadEffect(load);

    if (!user) return null;

    const today = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
    const line = headline(roleName, stats);

    return (
        <div className="space-y-6">
            <header>
                <p className="text-[15px] text-on-surface-variant first-letter:uppercase">{today}, {ROLE_SUBTITLES[roleName]?.toLowerCase() || 'tổng quan'}</p>
                <h1 className="mt-1 text-[28px] md:text-[32px] font-bold tracking-tight text-on-surface">
                    {getGreeting()}, {givenName(user.fullName)}{line ? `. ${line}` : ''}
                </h1>
            </header>

            {error && <InlineNotice type="danger" message={error} onClose={() => setError(null)} />}

            {(roleName === 'ADMIN' || roleName === 'DEPARTMENT_ADMIN') && <OverviewSection isAdmin={roleName === 'ADMIN'} />}
            {personal && !stats && !error && <SkeletonBlock lines={4} label="Đang tải số liệu" />}
            {roleName === 'LECTURER' && stats && <LecturerSection stats={stats} />}
            {roleName === 'STUDENT' && stats && <StudentSection stats={stats} />}
        </div>
    );
}
