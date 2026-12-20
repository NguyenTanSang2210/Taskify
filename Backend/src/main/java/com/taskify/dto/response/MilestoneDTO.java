package com.taskify.dto.response;

import com.taskify.entity.Milestone;
import com.taskify.entity.rubric.Criterion;

import java.time.LocalDateTime;
import java.util.List;

public record MilestoneDTO(Long id, String title, String description, LocalDateTime startDate,
                           LocalDateTime deadline, LocalDateTime createdAt, TopicRefDTO topic, Integer weight,
                           List<Criterion> criteria) {
    public static MilestoneDTO from(Milestone m) {
        return m == null ? null : new MilestoneDTO(m.getId(), m.getTitle(), m.getDescription(), m.getStartDate(),
                m.getDeadline(), m.getCreatedAt(), TopicRefDTO.from(m.getTopic()), m.getWeight(),
                m.getRubric() == null ? List.of() : m.getRubric());
    }
}
