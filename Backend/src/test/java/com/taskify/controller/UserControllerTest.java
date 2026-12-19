package com.taskify.controller;

import com.taskify.DataSeeder;
import com.taskify.config.SecurityConfig;
import com.taskify.entity.Department;
import com.taskify.entity.Role;
import com.taskify.entity.User;
import com.taskify.repository.AcademicClassRepository;
import com.taskify.repository.DepartmentRepository;
import com.taskify.repository.LecturerRepository;
import com.taskify.repository.RoleRepository;
import com.taskify.repository.StudentRepository;
import com.taskify.repository.UserRepository;
import com.taskify.security.JwtAuthenticationFilter;
import com.taskify.security.JwtTokenProvider;
import com.taskify.service.AuditLogService;
import com.taskify.service.CustomUserDetailsService;
import com.taskify.service.SecurityScopeService;
import com.taskify.service.UserService;
import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Optional;

@WebMvcTest(UserController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import({SecurityConfig.class, UserService.class})
@SuppressWarnings("null")
public class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserRepository userRepository;

    @MockitoBean
    private RoleRepository roleRepository;
    
    @MockitoBean
    private StudentRepository studentRepository;

    @MockitoBean
    private LecturerRepository lecturerRepository;

    @MockitoBean
    private DepartmentRepository departmentRepository;

    @MockitoBean
    private AcademicClassRepository academicClassRepository;
    
    @MockitoBean
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private AuditLogService auditLogService;

    @MockitoBean
    private SecurityScopeService scope;

    @MockitoBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @MockitoBean
    private JwtTokenProvider jwtTokenProvider;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @MockitoBean
    private DataSeeder dataSeeder;

    @MockitoBean
    private com.taskify.service.OtpService otpService;

    @MockitoBean
    private com.taskify.service.RefreshTokenService refreshTokenService;

    @MockitoBean
    private com.taskify.security.SessionCookies sessionCookies;

    @Test
    @WithMockUser(username = "admin", roles = {"ADMIN"})
    public void getAllRoles_ShouldReturnRoles() throws Exception {
        Role r = new Role("STUDENT");
        given(roleRepository.findAll()).willReturn(List.of(r));

        mockMvc.perform(get("/api/users/roles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("STUDENT"));
    }

    @Test
    @WithMockUser(username = "admin", roles = {"ADMIN"})
    public void updateStatus_ShouldUpdateActive() throws Exception {
        User u = new User();
        u.setId(1L);
        u.setActive(true);
        
        given(userRepository.findById(1L)).willReturn(Optional.of(u));
        given(userRepository.save(any(User.class))).willAnswer(invocation -> invocation.getArgument(0));

        mockMvc.perform(put("/api/users/1/status")
                .param("active", "false"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));
    }

    @Test
    @WithMockUser(username = "admin", roles = {"ADMIN"})
    public void createUser_ShouldCreateLecturerRole() throws Exception {
        Role lecturerRole = new Role("LECTURER");
        lecturerRole.setId(2L);
        Department dept = new Department();
        dept.setId(10L);

        given(userRepository.findByUsername("newlecturer")).willReturn(Optional.empty());
        given(userRepository.findByEmail("newlecturer@example.com")).willReturn(Optional.empty());
        given(roleRepository.findById(2L)).willReturn(Optional.of(lecturerRole));
        given(departmentRepository.findById(10L)).willReturn(Optional.of(dept));
        given(passwordEncoder.encode("Matkhau2026")).willReturn("ENC");
        given(userRepository.save(any(User.class))).willAnswer(invocation -> {
            User arg = invocation.getArgument(0);
            arg.setId(1L);
            return arg;
        });
        given(userRepository.getReferenceById(1L)).willAnswer(invocation -> {
            User ref = new User();
            ref.setId(1L);
            return ref;
        });
        given(lecturerRepository.existsById(1L)).willReturn(false);

        String payload = """
                {
                  "username": "newlecturer",
                  "password": "Matkhau2026",
                  "fullName": "New Lecturer",
                  "email": "newlecturer@example.com",
                  "phone": "0123456789",
                  "roleId": 2,
                  "departmentId": 10,
                  "degree": "PhD",
                  "speciality": "AI"
                }
                """;

        mockMvc.perform(post("/api/users/create")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.username").value("newlecturer"))
                .andExpect(jsonPath("$.fullName").value("New Lecturer"));
    }
}
