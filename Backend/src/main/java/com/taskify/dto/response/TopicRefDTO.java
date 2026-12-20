package com.taskify.dto.response;

import com.taskify.entity.Topic;

public record TopicRefDTO(Long id, String title) {
    public static TopicRefDTO from(Topic t) {
        return t == null ? null : new TopicRefDTO(t.getId(), t.getTitle());
    }
}
