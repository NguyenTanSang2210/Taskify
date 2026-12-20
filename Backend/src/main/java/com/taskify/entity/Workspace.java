package com.taskify.entity;

import com.taskify.entity.enums.RegistrationMode;
import com.taskify.entity.enums.TeamMode;
import com.taskify.entity.enums.WorkspaceStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Entity
@Table(name = "workspaces")
@Getter
@Setter
@NoArgsConstructor
public class Workspace {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @Column(nullable = false, length = 255)
    private String name;

    @Column(length = 50)
    private String type;

    @Column(length = 50)
    private String semester;

    private LocalDateTime startAt;

    private LocalDateTime endAt;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR) // cột varchar (không dùng kiểu ENUM của MySQL) để thêm giá trị mới không phải ALTER
    @Column(nullable = false, length = 30)
    private WorkspaceStatus status = WorkspaceStatus.DRAFT;

    @Column(nullable = false)
    private boolean active = true;

    /** P5-B1: đăng ký từng người hay theo nhóm. */
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "team_mode", nullable = false, length = 20)
    private TeamMode teamMode = TeamMode.INDIVIDUAL;

    /** Số thành viên tối đa của một nhóm (tính cả nhóm trưởng). */
    @Column(name = "max_team_size", nullable = false)
    private int maxTeamSize = 3;

    /** P5-B5: sinh viên tự đăng ký (DIRECT) hay nộp nguyện vọng để khoa xếp (PREFERENCE). */
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "registration_mode", nullable = false, length = 20)
    private RegistrationMode registrationMode = RegistrationMode.DIRECT;

    public boolean isPreferenceMode() {
        return registrationMode == RegistrationMode.PREFERENCE;
    }

    public boolean isTeamMode() {
        return teamMode == TeamMode.TEAM;
    }
}
