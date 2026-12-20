package com.taskify.entity.rubric;

/** P5-B3: điểm một tiêu chí, chụp lại tên và điểm tối đa của tiêu chí tại lúc chấm. */
public record CriterionScore(String title, double maxScore, double score) {
}
