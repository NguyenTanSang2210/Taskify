package com.taskify.dto.response;

import java.time.LocalDateTime;
import java.util.List;

/** P5-B5 — nguyện vọng đề tài và kết quả khoa xếp. */
public final class PreferenceDTO {

    private PreferenceDTO() {
    }

    public record Option(Long topicId, String title, String lecturerName, int capacity, long approved) {
    }

    public record Choice(int rank, Long topicId, String title, String lecturerName) {
    }

    /**
     * Một đợt xếp theo nguyện vọng, nhìn từ phía sinh viên. {@code canSubmit}: đợt đang mở đăng ký, sinh viên chưa có đề
     * tài, và (đợt theo nhóm) là nhóm trưởng. {@code assignedTopicTitle}: đề tài đã được xếp, nếu có.
     */
    public record Mine(Long workspaceId, String workspaceName, String workspaceStatus, boolean teamMode, String teamName,
                       int applicantSize, boolean canSubmit, String blockedReason, List<Choice> preferences, LocalDateTime submittedAt,
                       String assignedTopicTitle, List<Option> options) {
    }

    public record TopicDemand(Long topicId, String title, String lecturerName, int capacity, long approved, long rank1, long rank2, long rank3) {
    }

    public record Summary(Long workspaceId, String workspaceStatus, boolean preferenceMode, long applicants, long waiting, List<TopicDemand> topics) {
    }

    public record Unassigned(String name, String teamName, int size, List<String> choices) {
    }

    public record AllocationResult(int assignedApplicants, int assignedStudents, List<Unassigned> unassigned) {
    }
}
