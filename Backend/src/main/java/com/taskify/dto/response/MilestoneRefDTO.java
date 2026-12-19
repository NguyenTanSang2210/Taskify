package com.taskify.dto.response;

import com.taskify.entity.Milestone;

public record MilestoneRefDTO(Long id, String title) {
    public static MilestoneRefDTO from(Milestone m) {
        return m == null ? null : new MilestoneRefDTO(m.getId(), m.getTitle());
    }
}
