package com.taskify.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotBlank;

/** Đổi mật khẩu bắt buộc lần đầu (đang dùng mật khẩu tạm). Người dùng lấy từ preAuthToken phạm vi PWD_CHANGE. */
public record InitialPasswordRequest(
        @NotBlank(message = "Thiếu phiên xác thực") String preAuthToken,
        @NotBlank(message = "Vui lòng nhập mật khẩu mới") String newPassword,
        // Ô "Nhập lại mật khẩu mới": không bắt buộc (client cũ không gửi), có gửi thì phải khớp
        @Size(max = 255) String confirmPassword
) {

    @AssertTrue(message = "Mật khẩu nhập lại chưa khớp với mật khẩu mới")
    boolean isConfirmMatching() {
        return confirmPassword == null || confirmPassword.equals(newPassword);
    }
}
