package com.taskify.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDateTime;

/** P5-B4: xếp đề tài vào hội đồng (topicId khi thêm) với giảng viên phản biện và giờ bảo vệ; khi sửa thay cả hai. */
public record DefenseTopicRequest(
        @NotNull(groups = OnCreate.class, message = "Thiếu đề tài") @Positive(message = "Đề tài không hợp lệ") Long topicId,
        @Positive(message = "Giảng viên phản biện không hợp lệ") Long reviewerId,
        @FieldLabel("Giờ bảo vệ") LocalDateTime slotAt) {
}
