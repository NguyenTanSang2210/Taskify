import { TOPIC_STATUS, WORKSPACE_STATUS, statusLabel } from '../../constants/status';

export const getWorkspaceStatusLabel = (status) => statusLabel(WORKSPACE_STATUS, status);
export const NEXT_WORKSPACE_STATUS = {
    DRAFT: 'OPEN_TOPIC',
    OPEN_TOPIC: 'OPEN_REGISTRATION',
    OPEN_REGISTRATION: 'LOCK_REGISTRATION',
    LOCK_REGISTRATION: 'IN_PROGRESS',
    IN_PROGRESS: 'CLOSED',
};
export const getTopicStatusLabel = (status) => statusLabel(TOPIC_STATUS, status);

// P5-B1: cách đăng ký của đợt — một lựa chọn gộp chế độ và số người tối đa ("INDIVIDUAL" | "TEAM:3")
export const TEAM_OPTIONS = [
    { value: 'INDIVIDUAL', label: 'Từng người' },
    ...[2, 3, 4, 5].map((n) => ({ value: `TEAM:${n}`, label: `Theo nhóm, tối đa ${n} người` })),
];
export const teamOptionOf = (w) => (w?.teamMode === 'TEAM' ? `TEAM:${w.maxTeamSize || 3}` : 'INDIVIDUAL');
export const teamPayloadOf = (option) => {
    if (!option || option === 'INDIVIDUAL') return { teamMode: 'INDIVIDUAL' };
    return { teamMode: 'TEAM', maxTeamSize: Number(option.split(':')[1]) || 3 };
};
/** Chỉ đổi cách đăng ký khi đợt còn là bản nháp hoặc đang mở đề tài (khớp backend). */
export const canChangeTeamMode = (status) => status === 'DRAFT' || status === 'OPEN_TOPIC';

// P5-B5: sinh viên tự đăng ký (giảng viên duyệt) hay nộp nguyện vọng để khoa xếp
export const REGISTRATION_MODE_OPTIONS = [
    { value: 'DIRECT', label: 'Sinh viên đăng ký, giảng viên duyệt' },
    { value: 'PREFERENCE', label: 'Nộp nguyện vọng, khoa xếp' },
];
