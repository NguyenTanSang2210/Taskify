package com.taskify.repository;

import com.taskify.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    long countByUser_Department_Id(Long departmentId);

    /** Tìm theo mã sinh viên (mã cũ có thể trùng giữa các lớp nên trả danh sách). */
    @Query("select s from Student s join fetch s.user where lower(s.studentCode) = lower(:code)")
    List<Student> findByCode(@Param("code") String code);
}
