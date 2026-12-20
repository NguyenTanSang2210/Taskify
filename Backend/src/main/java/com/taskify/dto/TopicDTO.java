package com.taskify.dto;

import com.taskify.entity.enums.TopicStatus;
import com.taskify.entity.Topic;
import lombok.Data;

@Data
public class TopicDTO {
    private Long id;
    private String title;
    private String description;
    private TopicStatus status;
    private Integer capacity;
    private Long lecturerId;
    private String lecturerName;
    private Long workspaceId;
    private String workspaceName;
    /** P5-B1: đợt đăng ký từng người (INDIVIDUAL) hay theo nhóm (TEAM). */
    private String teamMode;
    private Integer maxTeamSize;
    private String registrationMode;

    public TopicDTO(Topic t) {
        if (t == null) return;
        this.id = t.getId();
        this.title = t.getTitle();
        this.description = t.getDescription();
        this.status = t.getStatus();
        this.capacity = t.getCapacity();
        if (t.getLecturer() != null) {
            this.lecturerId = t.getLecturer().getId();
            if (t.getLecturer().getUser() != null) {
                this.lecturerName = t.getLecturer().getUser().getFullName();
            }
        }
        if (t.getWorkspace() != null) {
            this.workspaceId = t.getWorkspace().getId();
            this.workspaceName = t.getWorkspace().getName();
            this.teamMode = t.getWorkspace().getTeamMode() == null ? null : t.getWorkspace().getTeamMode().name();
            this.maxTeamSize = t.getWorkspace().getMaxTeamSize();
            this.registrationMode = t.getWorkspace().getRegistrationMode() == null ? null : t.getWorkspace().getRegistrationMode().name();
        }
    }
}
