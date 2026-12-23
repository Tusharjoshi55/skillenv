package com.skillenv.api.projects.controller;

import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.service.AuthService;
import com.skillenv.api.projects.dto.ProjectResponse;
import com.skillenv.api.projects.dto.ProjectWorkspaceResponse;
import com.skillenv.api.projects.dto.SubmitProjectRequest;
import com.skillenv.api.projects.service.ProjectService;

@RestController
@RequestMapping("/api/v1/projects")
public class ProjectController {

    private final ProjectService projectService;
    private final AuthService authService;

    public ProjectController(ProjectService projectService, AuthService authService) {
        this.projectService = projectService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<ProjectWorkspaceResponse> listProjects(
            @RequestParam(required = false) Long internshipId,
            @RequestParam(required = false) String status) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(projectService.getWorkspace(user, internshipId, status));
    }

    @GetMapping("/{projectId}")
    public ResponseEntity<ProjectResponse> getProject(@PathVariable Long projectId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(projectService.getProject(user, projectId));
    }

    @PatchMapping("/{projectId}/start")
    public ResponseEntity<ProjectResponse> startProject(@PathVariable Long projectId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(projectService.startProject(user, projectId));
    }

    @PostMapping("/{projectId}/submit")
    public ResponseEntity<ProjectResponse> submitProject(
            @PathVariable Long projectId,
            @Valid @RequestBody SubmitProjectRequest request) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(projectService.submitProject(user, projectId, request));
    }

    @GetMapping("/{projectId}/evaluation")
    public ResponseEntity<Map<String, Object>> getEvaluation(@PathVariable Long projectId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(projectService.getEvaluation(user, projectId));
    }
}
