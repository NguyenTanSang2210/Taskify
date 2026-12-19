package com.taskify.repository;

import com.taskify.entity.TeamMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface TeamMemberRepository extends JpaRepository<TeamMember, Long> {

    Optional<TeamMember> findByWorkspace_IdAndStudent_Id(Long workspaceId, Long studentId);

    boolean existsByWorkspace_IdAndStudent_Id(Long workspaceId, Long studentId);

    long countByTeam_Id(Long teamId);

    Optional<TeamMember> findByTeam_IdAndStudent_Id(Long teamId, Long studentId);

    /** Thành viên của nhiều nhóm trong một câu, kèm sinh viên và tài khoản. */
    @Query("""
            select m from TeamMember m join fetch m.team join fetch m.student s join fetch s.user
            where m.team.id in :teamIds order by m.joinedAt, m.id
            """)
    List<TeamMember> findWithStudentsByTeamIds(@Param("teamIds") Collection<Long> teamIds);

    /** Các nhóm sinh viên đang tham gia (mọi đợt), kèm nhóm, đợt và nhóm trưởng. */
    @Query("""
            select m from TeamMember m join fetch m.team t join fetch t.workspace join fetch t.leader
            where m.student.id = :studentId
            """)
    List<TeamMember> findOfStudent(@Param("studentId") Long studentId);
}
