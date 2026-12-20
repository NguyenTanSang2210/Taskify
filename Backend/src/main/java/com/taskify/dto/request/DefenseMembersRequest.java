package com.taskify.dto.request;

import com.taskify.entity.enums.DefenseRole;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

/** P5-B4: danh sách thành viên hội đồng (thay cả danh sách): 3–7 người, đúng một chủ tịch và một thư ký. */
public record DefenseMembersRequest(
        @NotNull(message = "Thiếu danh sách thành viên") @Size(min = 3, max = 7, message = "Hội đồng có từ 3 đến 7 thành viên")
        List<@Valid @NotNull Item> members) {

    public record Item(@NotNull(message = "Thiếu giảng viên") @Positive Long lecturerId,
                       @NotNull(message = "Thiếu vai trò") DefenseRole role) {
    }
}
