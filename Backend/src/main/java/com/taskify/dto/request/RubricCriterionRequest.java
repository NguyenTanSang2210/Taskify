package com.taskify.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** P5-B3: một tiêu chí chấm khi tạo / sửa mốc. */
public record RubricCriterionRequest(
        @NotBlank(message = "Tên tiêu chí không được để trống") @Size(max = 200, message = "Tên tiêu chí tối đa 200 ký tự") String title,
        @Size(max = 1000, message = "Mô tả tiêu chí tối đa 1000 ký tự") String description,
        @FieldLabel("Điểm tối đa của tiêu chí") @NotNull(message = "Điểm tối đa của tiêu chí là bắt buộc")
        @DecimalMin(value = "0.25", message = "Điểm tối đa của tiêu chí từ 0,25 đến 10")
        @DecimalMax(value = "10", message = "Điểm tối đa của tiêu chí từ 0,25 đến 10") Double maxScore) {

    public RubricCriterionRequest {
        title = Texts.trim(title);
        description = Texts.blankToNull(description);
    }
}
