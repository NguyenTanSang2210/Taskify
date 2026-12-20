package com.taskify.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/** P5-B1: sinh viên lập nhóm trong một đợt đăng ký theo nhóm (người lập là nhóm trưởng). */
public record TeamCreateRequest(
        @FieldLabel("Đợt") @NotNull(message = "Thiếu đợt") @Positive(message = "Đợt không hợp lệ") Long workspaceId,
        @NotBlank(message = "Tên nhóm không được để trống") @Size(max = 120, message = "Tên nhóm tối đa 120 ký tự") String name) {

    public TeamCreateRequest {
        name = Texts.blankToNull(name);
    }
}
