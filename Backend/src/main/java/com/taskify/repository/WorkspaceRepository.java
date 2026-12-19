package com.taskify.repository;

import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.entity.Workspace;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkspaceRepository extends JpaRepository<Workspace, Long> {
    List<Workspace> findByDepartment_IdOrderByIdDesc(Long departmentId);
    List<Workspace> findByStatusOrderByIdDesc(WorkspaceStatus status);
    List<Workspace> findByDepartment_IdAndStatusOrderByIdDesc(Long departmentId, WorkspaceStatus status);
    long countByDepartment_Id(Long departmentId);
}
