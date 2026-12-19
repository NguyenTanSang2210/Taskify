package com.taskify.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** P5-B1: nhóm trưởng mời một sinh viên theo mã sinh viên. */
public record TeamInviteRequest(
        @NotBlank(message = "Mã sinh viên không được để trống") @Size(max = 50, message = "Mã sinh viên tối đa 50 ký tự") String studentCode) {

    public TeamInviteRequest {
        studentCode = Texts.blankToNull(studentCode);
    }
}
