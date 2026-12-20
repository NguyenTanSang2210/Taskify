package com.taskify.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Kích hoạt tài khoản do quản trị tạo: tên đăng nhập (hoặc email) + mã nhận qua email + mật khẩu mới. */
public record ActivateRequest(
        @NotBlank(message = "Vui lòng nhập tên đăng nhập hoặc email") @Size(max = 255) String identifier,
        @NotBlank(message = "Vui lòng nhập mã kích hoạt") @Size(max = 10, message = "Mã kích hoạt không hợp lệ") String code,
        @NotBlank(message = "Vui lòng nhập mật khẩu mới") String newPassword,
        // Ô "Nhập lại mật khẩu mới": không bắt buộc (client cũ không gửi), có gửi thì phải khớp
        @Size(max = 255) String confirmPassword
) {

    @AssertTrue(message = "Mật khẩu nhập lại chưa khớp với mật khẩu mới")
    boolean isConfirmMatching() {
        return confirmPassword == null || confirmPassword.equals(newPassword);
    }
}
