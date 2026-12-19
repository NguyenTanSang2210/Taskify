package com.taskify.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/** P5-B5: một nguyện vọng (thứ tự {@code rank} 1–3) của sinh viên, hoặc của nhóm do nhóm trưởng nộp. */
@Entity
@Table(name = "topic_preferences")
@Getter
@Setter
public class TopicPreference {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "workspace_id", nullable = false)
    private Workspace workspace;

    /** Người nộp: sinh viên, hoặc nhóm trưởng khi đợt đăng ký theo nhóm. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id")
    private Team team;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "topic_id", nullable = false)
    private Topic topic;

    @Column(name = "rank_no", nullable = false)
    private int rank;

    @Column(name = "submitted_at", nullable = false)
    private LocalDateTime submittedAt;
}
