package com.taskify.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/** Đề tài được xếp vào hội đồng, kèm giảng viên phản biện và giờ bảo vệ. */
@Entity
@Table(name = "defense_topics", uniqueConstraints = @UniqueConstraint(name = "uk_defense_topic", columnNames = "topic_id"))
@Getter
@Setter
public class DefenseTopic {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "committee_id", nullable = false)
    private DefenseCommittee committee;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "topic_id", nullable = false)
    private Topic topic;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewer_id")
    private Lecturer reviewer;

    @Column(name = "slot_at")
    private LocalDateTime slotAt;
}
