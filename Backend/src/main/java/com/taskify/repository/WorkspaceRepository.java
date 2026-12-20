package com.taskify.repository;

import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.entity.Workspace;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface WorkspaceRepository extends JpaRepository<Workspace, Long> {
    List<Workspace> findByDepartment_IdOrderByIdDesc(Long departmentId);
    List<Workspace> findByStatusOrderByIdDesc(WorkspaceStatus status);
    List<Workspace> findByDepartment_IdAndStatusOrderByIdDesc(Long departmentId, WorkspaceStatus status);
    long countByDepartment_Id(Long departmentId);

    /** P5-B1: đợt đăng ký theo nhóm mà lớp này được gán, ở các giai đoạn sinh viên còn thấy nhóm. */
    @Query("""
            select w from WorkspaceClass wc join wc.workspace w join fetch w.department
            where wc.academicClass.id = :classId and wc.active = true and w.active = true
              and w.teamMode = com.taskify.entity.enums.TeamMode.TEAM and w.status in :statuses
            order by w.id desc
            """)
    List<Workspace> findTeamWorkspacesOfClass(@Param("classId") Long classId,
                                              @Param("statuses") Collection<WorkspaceStatus> statuses);

    /** P5-B5: đợt xếp theo nguyện vọng mà lớp này được gán, ở các giai đoạn sinh viên còn thấy nguyện vọng. */
    @Query("""
            select w from WorkspaceClass wc join wc.workspace w join fetch w.department
            where wc.academicClass.id = :classId and wc.active = true and w.active = true
              and w.registrationMode = com.taskify.entity.enums.RegistrationMode.PREFERENCE and w.status in :statuses
            order by w.id desc
            """)
    List<Workspace> findPreferenceWorkspacesOfClass(@Param("classId") Long classId,
                                                    @Param("statuses") Collection<WorkspaceStatus> statuses);
}
