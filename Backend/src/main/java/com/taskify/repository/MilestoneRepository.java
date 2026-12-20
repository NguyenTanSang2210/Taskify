package com.taskify.repository;

import com.taskify.entity.Milestone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface MilestoneRepository extends JpaRepository<Milestone, Long> {
    List<Milestone> findByTopic_IdOrderByDeadlineAsc(Long topicId);

    /** P5-C2: mốc của nhiều đề tài (lịch iCal). */
    @org.springframework.data.jpa.repository.EntityGraph(type = org.springframework.data.jpa.repository.EntityGraph.EntityGraphType.LOAD, attributePaths = "topic")
    List<Milestone> findByTopic_IdIn(java.util.Collection<Long> topicIds);

    /** Milestone có hạn trong [from, to) của đề tài thuộc workspace đang thực hiện. */
    @Query("""
            select m from Milestone m join fetch m.topic t
            where m.deadline >= :from and m.deadline < :to and t.workspace.status = com.taskify.entity.enums.WorkspaceStatus.IN_PROGRESS
            """)
    List<Milestone> findDueBetweenInActiveWorkspaces(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);
}
