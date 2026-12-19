package com.taskify.repository;

import com.taskify.entity.DefenseCommittee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DefenseCommitteeRepository extends JpaRepository<DefenseCommittee, Long> {

    @Query("select c from DefenseCommittee c join fetch c.workspace w join fetch w.department where c.workspace.id = :workspaceId order by c.defenseAt, c.id")
    List<DefenseCommittee> findByWorkspace(@Param("workspaceId") Long workspaceId);

    @Query("select c from DefenseCommittee c join fetch c.workspace w join fetch w.department where c.id = :id")
    Optional<DefenseCommittee> findWithWorkspace(@Param("id") Long id);
}
