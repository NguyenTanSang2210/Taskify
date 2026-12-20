package com.taskify.repository;

import com.taskify.entity.DefenseCommitteeMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface DefenseCommitteeMemberRepository extends JpaRepository<DefenseCommitteeMember, Long> {

    @Query("""
            select m from DefenseCommitteeMember m join fetch m.lecturer l join fetch l.user
            where m.committee.id in :committeeIds
            order by case when m.role = com.taskify.entity.enums.DefenseRole.CHAIR then 0
                          when m.role = com.taskify.entity.enums.DefenseRole.SECRETARY then 1 else 2 end, m.id
            """)
    List<DefenseCommitteeMember> findByCommitteeIds(@Param("committeeIds") Collection<Long> committeeIds);

    @Query("select m from DefenseCommitteeMember m join fetch m.committee c join fetch c.workspace where m.lecturer.id = :lecturerId")
    List<DefenseCommitteeMember> findOfLecturer(@Param("lecturerId") Long lecturerId);

    boolean existsByCommittee_IdAndLecturer_Id(Long committeeId, Long lecturerId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from DefenseCommitteeMember m where m.committee.id = :committeeId")
    void deleteByCommittee(@Param("committeeId") Long committeeId);
}
