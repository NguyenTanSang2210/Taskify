package com.taskify.dto;

import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.entity.Workspace;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class WorkspaceDTO {
    private Long id;
    private Long departmentId;
    private String departmentName;
    private String name;
    private String type;
    private String semester;
    private LocalDateTime startAt;
    private LocalDateTime endAt;
    private WorkspaceStatus status;
    private boolean active;
    private String teamMode;
    private int maxTeamSize;
    private String registrationMode;

    public WorkspaceDTO(Workspace ws) {
        if (ws == null) return;
        this.id = ws.getId();
        this.name = ws.getName();
        this.type = ws.getType();
        this.semester = ws.getSemester();
        this.startAt = ws.getStartAt();
        this.endAt = ws.getEndAt();
        this.status = ws.getStatus();
        this.active = ws.isActive();
        this.teamMode = ws.getTeamMode() == null ? null : ws.getTeamMode().name();
        this.maxTeamSize = ws.getMaxTeamSize();
        this.registrationMode = ws.getRegistrationMode() == null ? null : ws.getRegistrationMode().name();
        if (ws.getDepartment() != null) {
            this.departmentId = ws.getDepartment().getId();
            this.departmentName = ws.getDepartment().getName();
        }
    }
}
