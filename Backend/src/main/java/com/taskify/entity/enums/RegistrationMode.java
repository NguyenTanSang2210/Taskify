package com.taskify.entity.enums;

import com.taskify.util.Inputs;

import java.util.Locale;

/** Cách sinh viên nhận đề tài trong một đợt: tự đăng ký để giảng viên duyệt, hay nộp nguyện vọng để khoa xếp. */
public enum RegistrationMode {
    DIRECT, PREFERENCE;

    public static RegistrationMode parse(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw Inputs.badRequest("Cách xếp đề tài không hợp lệ: " + raw);
        }
    }
}
