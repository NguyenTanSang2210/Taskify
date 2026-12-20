package com.taskify.security;

import com.taskify.entity.Department;
import com.taskify.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Tài khoản bị tạm khóa / chưa kích hoạt: nhập ĐÚNG mật khẩu thì báo rõ lý do (trước đây báo "sai mật khẩu"
 * khiến quản trị tưởng tạo sai); nhập SAI mật khẩu vẫn chỉ báo chung để không dò được tài khoản.
 * Tạo tài khoản vai trò cần OTP mà thiếu email bị từ chối (không có email thì không nhận được OTP).
 */
@SuppressWarnings("null")
class DisabledAccountLoginIT extends AbstractSecurityIT {

    private Department dept;

    @BeforeEach
    void setUp() {
        dept = newDepartment("DIS");
    }

    private ResultActions login(String username, String password) throws Exception {
        return mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("username", username, "password", password))));
    }

    @Test
    void lockedAccount_correctPassword_saysLocked() throws Exception {
        User u = newUser("lock", "STUDENT", dept);
        u.setActive(false);
        userRepo.save(u);

        login(u.getUsername(), PASSWORD).andExpect(status().isUnauthorized())
                .andExpect(errorMessageContains("tạm khóa"));
    }

    @Test
    void notActivatedAccount_correctPassword_saysNotActivated() throws Exception {
        User u = newUser("noact", "STUDENT", dept);
        u.setActivated(false);
        userRepo.save(u);

        login(u.getUsername(), PASSWORD).andExpect(status().isUnauthorized())
                .andExpect(errorMessageContains("chưa được kích hoạt"));
    }

    @Test
    void lockedAccount_wrongPassword_staysGeneric() throws Exception {
        User u = newUser("lock2", "STUDENT", dept);
        u.setActive(false);
        userRepo.save(u);

        login(u.getUsername(), "sai-mat-khau1").andExpect(status().isUnauthorized())
                .andExpect(errorMessageIs("Sai tên đăng nhập hoặc mật khẩu"));
    }

    @Test
    void createOtpRoleWithoutEmail_isRejected() throws Exception {
        User admin = newUser("adm", "ADMIN", null);
        Long adminRoleId = roleRepo.findByName("ADMIN").orElseThrow().getId();

        mvc.perform(post("/api/users").header(AUTH, bearer(admin)).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of(
                                "username", unique("noemail"),
                                "password", "TamThoi2026x",
                                "fullName", "Không Email",
                                "roleId", adminRoleId))))
                .andExpect(status().isBadRequest())
                .andExpect(errorMessageContains("email"));
    }
}
