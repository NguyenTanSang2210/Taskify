package com.taskify.dto.response;

import com.taskify.entity.enums.WorkspaceStatus;

import java.time.LocalDateTime;
import java.util.List;

/**
 * P5-B1 — nhóm sinh viên. {@code locked}: nhóm đang có đăng ký chờ duyệt hoặc đã được duyệt nên không đổi thành viên;
 * {@code editable}: đợt còn ở giai đoạn cho lập / đổi nhóm.
 */
public record TeamDTO(Long id, String name, Long leaderId, boolean locked, List<Member> members, List<Invitation> invitations) {

    public record Member(Long studentId, String studentCode, String fullName, boolean leader, LocalDateTime joinedAt) {
    }

    /** Lời mời nhóm đã gửi, đang chờ trả lời. */
    public record Invitation(Long id, Long studentId, String studentCode, String fullName, LocalDateTime createdAt) {
    }

    /** Lời mời sinh viên nhận được. */
    public record Received(Long id, Long teamId, String teamName, String leaderName, int memberCount, LocalDateTime createdAt) {
    }

    /** Một đợt đăng ký theo nhóm, nhìn từ phía sinh viên: nhóm của mình (nếu có) và lời mời đang chờ. */
    public record WorkspaceTeams(Long workspaceId, String workspaceName, WorkspaceStatus workspaceStatus, int maxTeamSize,
                                 boolean editable, TeamDTO team, List<Received> invitations) {
    }
}
