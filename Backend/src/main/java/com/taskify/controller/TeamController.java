package com.taskify.controller;

import com.taskify.dto.request.TeamCreateRequest;
import com.taskify.dto.request.TeamInviteRequest;
import com.taskify.dto.response.TeamDTO;
import com.taskify.service.TeamService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** P5-B1 — nhóm sinh viên trong đợt đăng ký theo nhóm. */
@RestController
@RequestMapping("/api/teams")
@PreAuthorize("hasRole('STUDENT')")
public class TeamController {

    private final TeamService service;

    public TeamController(TeamService service) {
        this.service = service;
    }

    @GetMapping("/mine")
    public List<TeamDTO.WorkspaceTeams> mine() {
        return service.mine();
    }

    @PostMapping
    public TeamDTO create(@Valid @RequestBody TeamCreateRequest body) {
        return service.create(body);
    }

    @PostMapping("/{teamId}/invitations")
    public TeamDTO invite(@PathVariable Long teamId, @Valid @RequestBody TeamInviteRequest body) {
        return service.invite(teamId, body.studentCode());
    }

    @PostMapping("/invitations/{invitationId}/accept")
    public TeamDTO accept(@PathVariable Long invitationId) {
        return service.accept(invitationId);
    }

    @PostMapping("/invitations/{invitationId}/decline")
    public ResponseEntity<Void> decline(@PathVariable Long invitationId) {
        service.decline(invitationId);
        return ResponseEntity.noContent().build();
    }

    /** Tự rời nhóm (studentId là mình) hoặc nhóm trưởng mời thành viên ra. Trả 204 khi nhóm không còn ai. */
    @DeleteMapping("/{teamId}/members/{studentId}")
    public ResponseEntity<TeamDTO> removeMember(@PathVariable Long teamId, @PathVariable Long studentId) {
        TeamDTO team = service.removeMember(teamId, studentId);
        return team == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(team);
    }
}
