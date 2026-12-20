package com.taskify.entity.enums;

import com.taskify.util.Inputs;

import java.util.Locale;

/** Cách sinh viên đăng ký đề tài trong một đợt: từng người ({@link #INDIVIDUAL}) hay theo nhóm ({@link #TEAM}). */
public enum TeamMode {
    INDIVIDUAL, TEAM;

    public static TeamMode parse(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw Inputs.badRequest("Chế độ đăng ký không hợp lệ: " + raw);
        }
    }
}
