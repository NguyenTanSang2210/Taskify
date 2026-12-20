package com.taskify.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

/** P5-B4: tạo / sửa hội đồng (workspaceId chỉ dùng khi tạo). */
public record DefenseCommitteeRequest(
        @NotNull(groups = OnCreate.class, message = "Thiếu đợt") @Positive(message = "Đợt không hợp lệ") Long workspaceId,
        @NotBlank(message = "Tên hội đồng không được để trống") @Size(max = 150, message = "Tên hội đồng tối đa 150 ký tự") String name,
        @Size(max = 150, message = "Phòng / địa điểm tối đa 150 ký tự") String location,
        @FieldLabel("Ngày bảo vệ") LocalDateTime defenseAt) {

    public DefenseCommitteeRequest {
        name = Texts.blankToNull(name);
        location = Texts.blankToNull(location);
    }
}
