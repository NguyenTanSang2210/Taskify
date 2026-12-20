package com.taskify.dto.response;

import java.time.LocalDateTime;
import java.util.List;

/** P5-B4 — hội đồng bảo vệ, phản biện, bảng điểm và biên bản. */
public final class DefenseDTO {

    private DefenseDTO() {
    }

    public record Member(Long lecturerId, String fullName, String role, String roleLabel) {
    }

    public record TopicRow(Long defenseTopicId, Long topicId, String topicTitle, Long supervisorId, String supervisorName,
                           Long reviewerId, String reviewerName, LocalDateTime slotAt) {
    }

    public record Committee(Long id, Long workspaceId, String name, String location, LocalDateTime defenseAt,
                            boolean hasScores, List<Member> members, List<TopicRow> topics) {
    }

    public record TopicOption(Long id, String title, String supervisorName) {
    }

    /** Trang quản trị khoa: các hội đồng của đợt và đề tài chưa xếp. */
    public record WorkspaceCommittees(Long workspaceId, String workspaceStatus, List<Committee> committees, List<TopicOption> unassignedTopics) {
    }

    public record CouncilScore(Long lecturerId, String fullName, String roleLabel, Double score, String comment) {
    }

    /**
     * Bảng điểm một sinh viên: điểm hướng dẫn (điểm tổng kết GV hướng dẫn đã nhập), điểm phản biện, điểm từng thành viên
     * hội đồng, trung bình hội đồng và điểm tổng hợp = trung bình các phần đã có.
     */
    public record StudentSheet(Long studentId, String fullName, String studentCode, Double supervisorScore,
                               Double reviewerScore, String reviewerComment, List<CouncilScore> councilScores,
                               Double councilAverage, Double finalScore) {
    }

    public record MinutesTopic(TopicRow topic, List<StudentSheet> students) {
    }

    /** P5-C5 — kết quả bảo vệ của một đề tài trong hồ sơ đồ án. */
    public record TopicResult(String committeeName, String location, LocalDateTime defenseAt, LocalDateTime slotAt, String reviewerName,
                              List<Member> members, String formula, List<StudentSheet> students) {
    }

    public record Minutes(Committee committee, String workspaceName, String departmentName, String formula, List<MinutesTopic> topics) {
    }

    /** Một đề tài giảng viên được chấm (trong hội đồng và / hoặc phản biện), kèm điểm của chính mình. */
    public record Assignment(Long defenseTopicId, Long committeeId, String committeeName, String location, LocalDateTime defenseAt,
                             LocalDateTime slotAt, Long topicId, String topicTitle, String supervisorName, boolean council,
                             boolean reviewer, boolean canScore, List<MyStudent> students) {
    }

    public record MyStudent(Long studentId, String fullName, String studentCode, Double councilScore, String councilComment,
                            Double reviewerScore, String reviewerComment) {
    }

    /** Lịch bảo vệ của sinh viên. */
    public record Schedule(Long committeeId, String committeeName, String location, LocalDateTime defenseAt, LocalDateTime slotAt,
                           Long topicId, String topicTitle, String reviewerName, List<Member> members) {
    }
}
