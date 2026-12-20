package com.taskify.entity;

import com.taskify.entity.enums.DefenseScoreKind;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Entity
@Table(name = "defense_scores",
        uniqueConstraints = @UniqueConstraint(name = "uk_defense_score", columnNames = {"defense_topic_id", "student_id", "grader_id", "kind"}))
@Getter
@Setter
public class DefenseScore {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "defense_topic_id", nullable = false)
    private DefenseTopic defenseTopic;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "grader_id", nullable = false)
    private Lecturer grader;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 20)
    private DefenseScoreKind kind;

    @Column(nullable = false)
    private Double score;

    @Column(columnDefinition = "TEXT")
    private String comment;

    @Column(name = "graded_at", nullable = false)
    private LocalDateTime gradedAt;
}
