package com.taskify.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

/** Đổi mật khẩu khi đã đăng nhập. Không cắt khoảng trắng mật khẩu; chính sách mật khẩu kiểm tra ở PasswordPolicy. */
public record ChangePasswordRequest(
        @NotEmpty(message = "Vui lòng nhập mật khẩu hiện tại") @Size(max = 128, message = "Mật khẩu hiện tại không đúng") String oldPassword,
        @NotEmpty(message = "Vui lòng nhập mật khẩu mới") @Size(max = 128, message = "Mật khẩu tối đa 128 ký tự") String newPassword,
        // Ô "Nhập lại mật khẩu mới": không bắt buộc (client cũ không gửi), có gửi thì phải khớp
        @Size(max = 255) String confirmPassword) {

    @AssertTrue(message = "Mật khẩu nhập lại chưa khớp với mật khẩu mới")
    boolean isConfirmMatching() {
        return confirmPassword == null || confirmPassword.equals(newPassword);
    }
}
