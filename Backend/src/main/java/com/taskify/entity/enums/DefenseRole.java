package com.taskify.entity.enums;

/** Vai trò trong hội đồng bảo vệ. */
public enum DefenseRole {
    CHAIR("Chủ tịch"), SECRETARY("Thư ký"), MEMBER("Ủy viên");

    private final String label;

    DefenseRole(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}
