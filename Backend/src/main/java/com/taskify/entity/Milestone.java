package com.taskify.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import com.taskify.entity.rubric.Criterion;
import com.taskify.entity.rubric.RubricConverters;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "milestones")
@Getter
@Setter
public class Milestone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "start_date")
    private LocalDateTime startDate;

    @Column(name = "deadline")
    private LocalDateTime deadline;

    @ManyToOne
    @JoinColumn(name = "topic_id", nullable = false)
    private Topic topic;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    /** P4-05: trọng số của mốc trong điểm tổng kết (%, 0–100); null = mốc không tính điểm. */
    private Integer weight;

    /** P5-B3: tiêu chí chấm (null = chấm một điểm tổng như cũ). */
    @Convert(converter = RubricConverters.Criteria.class)
    @Column(columnDefinition = "TEXT")
    private List<Criterion> rubric;
}
