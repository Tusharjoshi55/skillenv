package com.skillenv.api.internship.controller;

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
import com.skillenv.api.internship.dto.SubmitTaskRequest;
import com.skillenv.api.internship.dto.TaskResponse;
import com.skillenv.api.internship.dto.TaskWorkspaceResponse;
import com.skillenv.api.internship.service.TaskService;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {

    private final TaskService taskService;
    private final AuthService authService;

    public TaskController(TaskService taskService, AuthService authService) {
        this.taskService = taskService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<TaskWorkspaceResponse> listTasks(
            @RequestParam(required = false) Long internshipId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(taskService.getWorkspace(user, internshipId, status, search));
    }

    @GetMapping("/{taskId}")
    public ResponseEntity<TaskResponse> getTask(@PathVariable Long taskId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(taskService.getTask(user, taskId));
    }

    @PatchMapping("/{taskId}/start")
    public ResponseEntity<TaskResponse> startTask(@PathVariable Long taskId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(taskService.startTask(user, taskId));
    }

    @PostMapping("/{taskId}/submit")
    public ResponseEntity<TaskResponse> submitTask(
            @PathVariable Long taskId,
            @Valid @RequestBody SubmitTaskRequest request) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(taskService.submitTask(user, taskId, request));
    }
}
