package com.taskify.service;

import com.taskify.dto.WorkspaceDTO;
import com.taskify.dto.request.WorkspaceRequest;
import com.taskify.entity.Department;
import com.taskify.entity.Workspace;
import com.taskify.entity.enums.RegistrationMode;
import com.taskify.entity.enums.TeamMode;
import com.taskify.entity.enums.WorkspaceStatus;
import com.taskify.exception.ApiException;
import com.taskify.exception.ErrorCodes;
import com.taskify.repository.DepartmentRepository;
import com.taskify.repository.TopicRepository;
import com.taskify.repository.WorkspaceClassRepository;
import com.taskify.repository.WorkspaceRepository;
import com.taskify.util.Inputs;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@SuppressWarnings("null")
public class WorkspaceService {

    private final WorkspaceRepository repo;
    private final DepartmentRepository deptRepo;
    private final TopicRepository topicRepo;
    private final WorkspaceClassRepository workspaceClassRepo;
    private final SecurityScopeService scope;
    private final AuditLogService auditLogService;

    public WorkspaceService(WorkspaceRepository repo, DepartmentRepository deptRepo, TopicRepository topicRepo, WorkspaceClassRepository workspaceClassRepo, SecurityScopeService scope, AuditLogService auditLogService) {
        this.repo = repo;
        this.deptRepo = deptRepo;
        this.topicRepo = topicRepo;
        this.workspaceClassRepo = workspaceClassRepo;
        this.scope = scope;
        this.auditLogService = auditLogService;
    }

    /** Đợt ở trạng thái OPEN_TOPIC của khoa người dùng (Admin: mọi khoa). */
    @Transactional(readOnly = true)
    public List<WorkspaceDTO> listOpenForTopics() {
        if (scope.hasRole("ADMIN")) {
            return repo.findByStatusOrderByIdDesc(WorkspaceStatus.OPEN_TOPIC).stream().map(WorkspaceDTO::new).toList();
        }
        var dept = scope.requireCurrentUser().getDepartment();
        if (dept == null) return List.of();
        return repo.findByDepartment_IdAndStatusOrderByIdDesc(dept.getId(), WorkspaceStatus.OPEN_TOPIC).stream().map(WorkspaceDTO::new).toList();
    }

    @Transactional(readOnly = true)
    public List<WorkspaceDTO> list(Long departmentId) {
        List<Workspace> list;
        if (departmentId == null) {
            if (scope.hasRole("ADMIN")) {
                list = repo.findAll();
            } else {
                Long currentDeptId = scope.requireCurrentUser().getDepartment() != null ? scope.requireCurrentUser().getDepartment().getId() : null;
                if (currentDeptId == null) return List.of();
                list = repo.findByDepartment_IdOrderByIdDesc(currentDeptId);
            }
        } else {
            scope.requireDepartmentAccess(departmentId);
            list = repo.findByDepartment_IdOrderByIdDesc(departmentId);
        }
        return list.stream().map(WorkspaceDTO::new).toList();
    }

    @Transactional(readOnly = true)
    public WorkspaceDTO get(Long id) {
        Workspace w = repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đợt."));
        scope.requireDepartmentAccess(w.getDepartment().getId());
        return new WorkspaceDTO(w);
    }

    @Transactional
    public WorkspaceDTO create(WorkspaceRequest body) {
        Long departmentId;
        if (scope.hasRole("ADMIN")) {
            departmentId = body.departmentId();
            if (departmentId == null) throw Inputs.badRequest("Khoa (departmentId) là bắt buộc");
        } else {
            departmentId = scope.requireCurrentUser().getDepartment() != null ? scope.requireCurrentUser().getDepartment().getId() : null;
        }
        scope.requireDepartmentAccess(departmentId);
        Department dept = deptRepo.findById(departmentId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy khoa."));

        Workspace w = new Workspace();
        w.setDepartment(dept);
        w.setName(body.name());
        w.setType(body.type());
        w.setSemester(body.semester());
        if (body.active() != null) w.setActive(body.active());
        w.setStartAt(body.startAt());
        w.setEndAt(body.endAt());
        applyTeamSettings(w, body);
        validatePeriod(w);
        
        Workspace saved = repo.save(w);
        auditLogService.log("CREATE_WORKSPACE", "Workspace", saved.getId().toString(), "dept=" + dept.getId());
        return new WorkspaceDTO(saved);
    }

    @Transactional
    public WorkspaceDTO update(Long id, WorkspaceRequest body) {
        Workspace w = repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đợt."));
        scope.requireDepartmentAccess(w.getDepartment().getId());
        
        if (w.getStatus() != WorkspaceStatus.DRAFT) {
            if (body.touchesDraftOnlyFields()) {
                throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Chỉ sửa thông tin đợt khi đợt còn là bản nháp.");
            }
        }
        
        if (body.touchesTeamFields() && !w.getStatus().allowsConfiguration()) {
            throw ApiException.badRequest(ErrorCodes.WORKSPACE_PHASE, "Chỉ đổi cách đăng ký (từng người / theo nhóm, tự đăng ký / nguyện vọng) khi đợt còn là bản nháp hoặc đang mở đề tài.");
        }
        applyTeamSettings(w, body);
        if (body.name() != null) w.setName(body.name());
        if (body.type() != null) w.setType(body.type());
        if (body.semester() != null) w.setSemester(body.semester());
        if (body.active() != null) w.setActive(body.active());
        if (body.startAt() != null) w.setStartAt(body.startAt());
        if (body.endAt() != null) w.setEndAt(body.endAt());
        validatePeriod(w);

        Workspace saved = repo.save(w);
        auditLogService.log("UPDATE_WORKSPACE", "Workspace", saved.getId().toString(), "updated");
        return new WorkspaceDTO(saved);
    }

    @Transactional
    public WorkspaceDTO transition(Long id, String to) {
        Workspace w = repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đợt"));
        scope.requireDepartmentAccess(w.getDepartment().getId());

        WorkspaceStatus current = w.getStatus();
        WorkspaceStatus target = WorkspaceStatus.parse(to);
        if (!current.canTransitionTo(target)) {
            throw ApiException.badRequest(ErrorCodes.INVALID_TRANSITION, "Không thể chuyển đợt từ \"" + current.label() + "\" sang \"" + target.label() + "\"");
        }

        requireTransitionPreconditions(w, current, target);
        w.setStatus(target);

        Workspace saved = repo.save(w);
        auditLogService.log("TRANSITION_WORKSPACE", "Workspace", saved.getId().toString(), current + " -> " + target);
        return new WorkspaceDTO(saved);
    }

    @Transactional
    public WorkspaceDTO open(Long id) {
        return transition(id, WorkspaceStatus.OPEN_TOPIC.name());
    }

    @Transactional
    public WorkspaceDTO close(Long id) {
        return transition(id, WorkspaceStatus.CLOSED.name());
    }

    private void requireTransitionPreconditions(Workspace w, WorkspaceStatus from, WorkspaceStatus to) {
        if (from == to) return;
        if (to == WorkspaceStatus.OPEN_REGISTRATION) {
            long activeClassCount = workspaceClassRepo.countByWorkspace_IdAndActiveTrue(w.getId());
            if (activeClassCount <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần gán ít nhất một lớp cho đợt trước khi mở đăng ký");
            }
            long topicCount = topicRepo.countByWorkspace_Id(w.getId());
            if (topicCount <= 0) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cần có ít nhất một đề tài trong đợt trước khi mở đăng ký");
            }
        }
    }

    /** P5-B1: đăng ký từng người hay theo nhóm, và số thành viên tối đa của nhóm. */
    private static void applyTeamSettings(Workspace w, WorkspaceRequest body) {
        TeamMode mode = TeamMode.parse(body.teamMode());
        if (mode != null) w.setTeamMode(mode);
        if (body.maxTeamSize() != null) w.setMaxTeamSize(body.maxTeamSize());
        RegistrationMode reg = RegistrationMode.parse(body.registrationMode());
        if (reg != null) w.setRegistrationMode(reg);
    }

    private static void validatePeriod(Workspace w) {
        if (w.getStartAt() != null && w.getEndAt() != null && w.getEndAt().isBefore(w.getStartAt())) {
            throw Inputs.badRequest("Ngày kết thúc phải sau ngày bắt đầu");
        }
    }
}
