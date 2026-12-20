package com.taskify.repository;

import com.taskify.entity.Team;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface TeamRepository extends JpaRepository<Team, Long> {

    /** Khóa dòng nhóm khi đổi thành viên / mời để hai thao tác đồng thời không vượt số thành viên tối đa. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from Team t join fetch t.workspace join fetch t.leader where t.id = :id")
    Optional<Team> findByIdForUpdate(@Param("id") Long id);
}
