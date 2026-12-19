package com.taskify.repository;

import com.taskify.entity.TeamInvitation;
import com.taskify.entity.enums.TeamInvitationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface TeamInvitationRepository extends JpaRepository<TeamInvitation, Long> {

    /** Xóa (qua EntityManager) mọi lời mời của nhóm trước khi giải tán nhóm. */
    void deleteByTeam_Id(Long teamId);

    long countByTeam_IdAndStatus(Long teamId, TeamInvitationStatus status);

    boolean existsByTeam_IdAndStudent_IdAndStatus(Long teamId, Long studentId, TeamInvitationStatus status);

    /** Lời mời đang chờ mà nhóm đã gửi (kèm sinh viên được mời). */
    @Query("""
            select i from TeamInvitation i join fetch i.student s join fetch s.user
            where i.team.id in :teamIds and i.status = com.taskify.entity.enums.TeamInvitationStatus.PENDING
            order by i.createdAt, i.id
            """)
    List<TeamInvitation> findPendingByTeamIds(@Param("teamIds") Collection<Long> teamIds);

    /** Lời mời đang chờ gửi tới một sinh viên (kèm nhóm, đợt, nhóm trưởng). */
    @Query("""
            select i from TeamInvitation i join fetch i.team t join fetch t.workspace join fetch t.leader l join fetch l.user
            where i.student.id = :studentId and i.status = com.taskify.entity.enums.TeamInvitationStatus.PENDING
            order by i.createdAt desc, i.id desc
            """)
    List<TeamInvitation> findPendingOfStudent(@Param("studentId") Long studentId);

    /** Lời mời khác đang chờ của sinh viên trong cùng đợt (để hủy khi đã vào một nhóm). */
    @Query("""
            select i from TeamInvitation i
            where i.student.id = :studentId and i.team.workspace.id = :workspaceId and i.id <> :exceptId
              and i.status = com.taskify.entity.enums.TeamInvitationStatus.PENDING
            """)
    List<TeamInvitation> findOtherPendingInWorkspace(@Param("studentId") Long studentId,
                                                     @Param("workspaceId") Long workspaceId,
                                                     @Param("exceptId") Long exceptId);
}
