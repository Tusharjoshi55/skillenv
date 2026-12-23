package com.skillenv.api.projects.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.service.AuthService;
import com.skillenv.api.projects.dto.MilestoneResponse;
import com.skillenv.api.projects.dto.MilestoneWorkspaceResponse;
import com.skillenv.api.projects.service.MilestoneService;

@RestController
@RequestMapping("/api/v1/milestones")
public class MilestoneController {

    private final MilestoneService milestoneService;
    private final AuthService authService;

    public MilestoneController(MilestoneService milestoneService, AuthService authService) {
        this.milestoneService = milestoneService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<MilestoneWorkspaceResponse> listMilestones(
            @RequestParam(required = false) Long internshipId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(milestoneService.getWorkspace(user, internshipId));
    }

    @GetMapping("/{milestoneId}")
    public ResponseEntity<MilestoneResponse> getMilestone(@PathVariable Long milestoneId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(milestoneService.getMilestone(user, milestoneId));
    }

    @PostMapping("/{milestoneId}/submit")
    public ResponseEntity<MilestoneResponse> submitMilestone(@PathVariable Long milestoneId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(milestoneService.submitMilestone(user, milestoneId));
    }
}
