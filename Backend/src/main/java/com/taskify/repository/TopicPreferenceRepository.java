package com.taskify.repository;

import com.taskify.entity.TopicPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TopicPreferenceRepository extends JpaRepository<TopicPreference, Long> {

    @Query("""
            select p from TopicPreference p join fetch p.topic t left join fetch t.lecturer l left join fetch l.user
            where p.workspace.id = :workspaceId and p.student.id = :studentId order by p.rank
            """)
    List<TopicPreference> findOf(@Param("workspaceId") Long workspaceId, @Param("studentId") Long studentId);

    /** Mọi nguyện vọng của đợt, kèm người nộp và nhóm, theo thời điểm nộp (để xếp công bằng: ai nộp trước được xét trước). */
    @Query("""
            select p from TopicPreference p join fetch p.student s join fetch s.user left join fetch p.team
            where p.workspace.id = :workspaceId order by p.submittedAt, p.id
            """)
    List<TopicPreference> findAllOfWorkspace(@Param("workspaceId") Long workspaceId);

    @Modifying(flushAutomatically = true)
    @Query("delete from TopicPreference p where p.workspace.id = :workspaceId and p.student.id = :studentId")
    void deleteOf(@Param("workspaceId") Long workspaceId, @Param("studentId") Long studentId);
}
