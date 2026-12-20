package com.taskify.repository;

import com.taskify.entity.ProgressReport;
import com.taskify.service.SimilarityService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProgressReportRepository extends JpaRepository<ProgressReport, Long> {
    @EntityGraph(type = EntityGraph.EntityGraphType.LOAD, attributePaths = {"student", "student.user", "topic", "milestone"})
    List<ProgressReport> findByStudent_IdOrderByCreatedAtDesc(Long studentId);
    @EntityGraph(type = EntityGraph.EntityGraphType.LOAD, attributePaths = {"student", "student.user", "topic", "milestone"})
    Page<ProgressReport> findByTopic_Id(Long topicId, Pageable pageable);
    /** P5-C5: mọi báo cáo của đề tài theo thứ tự thời gian (hồ sơ đồ án). */
    @EntityGraph(type = EntityGraph.EntityGraphType.LOAD, attributePaths = {"student", "student.user", "milestone"})
    List<ProgressReport> findByTopic_IdOrderByCreatedAtAsc(Long topicId);
    @EntityGraph(type = EntityGraph.EntityGraphType.LOAD, attributePaths = {"student", "student.user", "topic", "milestone"})
    List<ProgressReport> findByStudent_IdAndTopic_IdOrderByCreatedAtDesc(Long studentId, Long topicId);

    /** Nội dung các báo cáo cùng workspace — ứng viên so trùng lặp (chỉ lấy id + nội dung). */
    @Query("select new com.taskify.service.SimilarityService$Candidate(p.id, p.content) "
            + "from ProgressReport p where p.topic.workspace.id = :workspaceId")
    List<SimilarityService.Candidate> findSimilarityCandidatesInWorkspace(@Param("workspaceId") Long workspaceId);

    @Query("select new com.taskify.service.SimilarityService$Candidate(p.id, p.content) "
            + "from ProgressReport p where p.topic.id = :topicId")
    List<SimilarityService.Candidate> findSimilarityCandidatesInTopic(@Param("topicId") Long topicId);

    boolean existsByMilestone_Id(Long milestoneId);

    /** P4-05: [mã mốc, mã SV, lúc nộp, mã báo cáo] các bài nộp theo mốc của đề tài. */
    @Query("select p.milestone.id, p.student.id, p.createdAt, p.id from ProgressReport p where p.topic.id = :topicId and p.milestone is not null")
    List<Object[]> findMilestoneSubmissions(@Param("topicId") Long topicId);
}
