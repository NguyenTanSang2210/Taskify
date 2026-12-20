package com.taskify.entity.enums;

/** Lời mời vào nhóm: {@link #PENDING} → {@link #ACCEPTED} / {@link #DECLINED} (người được mời) hoặc {@link #CANCELLED} (nhóm trưởng rút lại, hay người được mời đã vào nhóm khác). */
public enum TeamInvitationStatus {
    PENDING, ACCEPTED, DECLINED, CANCELLED
}
