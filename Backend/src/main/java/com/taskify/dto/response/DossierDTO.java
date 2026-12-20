package com.taskify.dto.response;

import java.time.LocalDateTime;
import java.util.List;

/**
 * P5-C5 — hồ sơ đồ án của một đề tài, gom một chỗ để in / lưu PDF: thông tin đề tài, sinh viên và điểm hướng dẫn, bảng
 * mốc và điểm từng mốc, các báo cáo tiến độ, lịch và kết quả bảo vệ. Sinh viên chỉ thấy phần của mình.
 */
public record DossierDTO(LocalDateTime generatedAt, String generatedBy, TopicInfo topic, List<StudentInfo> students,
                         MilestoneBoardDTO milestones, List<Report> reports, DefenseDTO.TopicResult defense,
                         boolean defenseScoresHidden) {

    public record TopicInfo(Long id, String title, String description, String status, String workspaceName,
                            String departmentName, String supervisorName, String teamName) {
    }

    public record StudentInfo(Long id, String fullName, String studentCode, String className, Double supervisorScore,
                              String supervisorFeedback) {
    }

    public record Report(Long id, String title, String studentName, LocalDateTime createdAt, String status,
                         String milestoneTitle, String lecturerComment) {
    }
}
