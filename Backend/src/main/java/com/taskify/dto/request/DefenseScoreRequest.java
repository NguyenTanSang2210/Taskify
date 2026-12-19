package com.taskify.dto.request;

import com.taskify.entity.enums.DefenseScoreKind;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** P5-B4: điểm bảo vệ của một sinh viên do một thành viên hội đồng (COUNCIL) hoặc giảng viên phản biện (REVIEWER) chấm. */
public record DefenseScoreRequest(
        @NotNull(message = "Thiếu loại điểm") DefenseScoreKind kind,
        @FieldLabel("Điểm") @NotNull(message = "Điểm là bắt buộc")
        @DecimalMin(value = "0", message = "Điểm phải từ 0 đến 10") @DecimalMax(value = "10", message = "Điểm phải từ 0 đến 10") Double score,
        @Size(max = 5000, message = "Nhận xét tối đa 5000 ký tự") String comment) {

    public DefenseScoreRequest {
        comment = Texts.blankToNull(comment);
    }
}
