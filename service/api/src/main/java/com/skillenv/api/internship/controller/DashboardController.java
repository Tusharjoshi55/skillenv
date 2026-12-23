package com.skillenv.api.internship.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.service.AuthService;
import com.skillenv.api.internship.dto.DashboardResponse;
import com.skillenv.api.internship.service.DashboardService;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final AuthService authService;

    public DashboardController(DashboardService dashboardService, AuthService authService) {
        this.dashboardService = dashboardService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<DashboardResponse> getDashboard() {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(dashboardService.getDashboard(user));
    }
}
