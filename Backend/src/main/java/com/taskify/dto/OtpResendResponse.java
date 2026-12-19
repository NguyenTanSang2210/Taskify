package com.taskify.dto;

public record OtpResendResponse(boolean sent, int cooldownSeconds, String maskedEmail) {
}
