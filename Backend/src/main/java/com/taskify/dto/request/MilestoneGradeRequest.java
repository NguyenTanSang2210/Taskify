package com.taskify.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/** P4-05: giảng viên chấm điểm một mốc cho một sinh viên. */
public record MilestoneGradeRequest(
        @FieldLabel("Điểm") @NotNull(message = "Điểm là bắt buộc")
        @DecimalMin(value = "0", message = "Điểm phải từ 0 đến 10") @DecimalMax(value = "10", message = "Điểm phải từ 0 đến 10") Double score,
        @Size(max = 5000, message = "Nhận xét tối đa 5000 ký tự") String feedback,
        /** P5-B3: điểm từng tiêu chí theo thứ tự tiêu chí của mốc; có thì điểm mốc = tổng các điểm này. */
        @Size(max = 10, message = "Tối đa 10 tiêu chí") List<@NotNull(message = "Thiếu điểm tiêu chí") @DecimalMin(value = "0", message = "Điểm tiêu chí không âm") Double> criteriaScores) {

    public MilestoneGradeRequest {
        feedback = Texts.blankToNull(feedback);
    }
}
