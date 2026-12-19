package com.taskify.entity.rubric;

/** P5-B3: một tiêu chí chấm của mốc; tổng {@code maxScore} các tiêu chí của một mốc là 10. */
public record Criterion(String title, String description, double maxScore) {
}
