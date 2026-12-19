package com.taskify.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/** P5-B4: hội đồng bảo vệ của một đợt. */
@Entity
@Table(name = "defense_committees")
@Getter
@Setter
public class DefenseCommittee {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "workspace_id", nullable = false)
    private Workspace workspace;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 150)
    private String location;

    @Column(name = "defense_at")
    private LocalDateTime defenseAt;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
}
