package com.taskify.repository;

import com.taskify.entity.Student;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    /**
     * Khóa dòng sinh viên trong giao dịch: các thao tác của cùng một sinh viên (đăng ký đề tài, lập/vào nhóm, nộp
     * nguyện vọng) gửi hai lần cùng lúc chạy lần lượt, lần sau nhận thông báo nghiệp vụ thay vì lỗi trùng dữ liệu.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Student s where s.id = :id")
    Optional<Student> findByIdForUpdate(@Param("id") Long id);

    long countByUser_Department_Id(Long departmentId);

    /** Tìm theo mã sinh viên (mã cũ có thể trùng giữa các lớp nên trả danh sách). */
    @Query("select s from Student s join fetch s.user where lower(s.studentCode) = lower(:code)")
    List<Student> findByCode(@Param("code") String code);
}
