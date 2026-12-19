package com.taskify.repository;

import com.taskify.entity.DefenseScore;
import com.taskify.entity.enums.DefenseScoreKind;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface DefenseScoreRepository extends JpaRepository<DefenseScore, Long> {

    @Query("select s from DefenseScore s join fetch s.grader g join fetch g.user where s.defenseTopic.id in :ids")
    List<DefenseScore> findByDefenseTopicIds(@Param("ids") Collection<Long> ids);

    Optional<DefenseScore> findByDefenseTopic_IdAndStudent_IdAndGrader_IdAndKind(Long defenseTopicId, Long studentId, Long graderId, DefenseScoreKind kind);

    @Query("select count(s) > 0 from DefenseScore s where s.defenseTopic.committee.id = :committeeId")
    boolean existsForCommittee(@Param("committeeId") Long committeeId);

    boolean existsByDefenseTopic_Id(Long defenseTopicId);
}
