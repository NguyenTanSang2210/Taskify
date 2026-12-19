package com.taskify.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

/** P5-B5: nguyện vọng theo thứ tự ưu tiên (phần tử đầu là nguyện vọng 1), tối đa 3 đề tài. */
public record PreferenceRequest(
        @FieldLabel("Đợt") @NotNull(message = "Thiếu đợt") @Positive(message = "Đợt không hợp lệ") Long workspaceId,
        @NotNull(message = "Chọn ít nhất một đề tài") @Size(min = 1, max = 3, message = "Chọn từ 1 đến 3 đề tài")
        List<@NotNull(message = "Thiếu đề tài") @Positive(message = "Đề tài không hợp lệ") Long> topicIds) {
}
