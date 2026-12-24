package com.taskify.repository;

import com.taskify.entity.DefenseTopic;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface DefenseTopicRepository extends JpaRepository<DefenseTopic, Long> {

    String FETCH = "select d from DefenseTopic d join fetch d.committee c join fetch c.workspace w join fetch d.topic t "
            + "left join fetch t.lecturer tl left join fetch tl.user left join fetch d.reviewer r left join fetch r.user ";

    @Query(FETCH + "where c.id in :committeeIds order by d.slotAt, d.id")
    List<DefenseTopic> findByCommitteeIds(@Param("committeeIds") Collection<Long> committeeIds);

    @Query(FETCH + "where r.id = :lecturerId")
    List<DefenseTopic> findByReviewer(@Param("lecturerId") Long lecturerId);

    @Query(FETCH + "where t.id in :topicIds")
    List<DefenseTopic> findByTopicIds(@Param("topicIds") Collection<Long> topicIds);

    @Query(FETCH + "where d.id = :id")
    Optional<DefenseTopic> findFull(@Param("id") Long id);

    /** Khóa dòng đề tài trong hội đồng khi chấm: hai lượt lưu điểm cùng lúc chạy lần lượt, không tạo trùng. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d.id from DefenseTopic d where d.id = :id")
    Optional<Long> lockById(@Param("id") Long id);

    boolean existsByTopic_Id(Long topicId);

    long countByCommittee_Id(Long committeeId);
}
