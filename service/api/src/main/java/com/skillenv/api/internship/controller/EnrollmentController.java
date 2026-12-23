package com.skillenv.api.internship.controller;

import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.service.AuthService;
import com.skillenv.api.internship.dto.EnrollRequest;
import com.skillenv.api.internship.dto.EnrollmentResponse;
import com.skillenv.api.internship.service.EnrollmentService;

@RestController
@RequestMapping("/api/v1/enrollments")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;
    private final AuthService authService;

    public EnrollmentController(EnrollmentService enrollmentService, AuthService authService) {
        this.enrollmentService = enrollmentService;
        this.authService = authService;
    }

    @PostMapping
    public ResponseEntity<EnrollmentResponse> enroll(@Valid @RequestBody EnrollRequest request) {
        User user = authService.getCurrentUser();
        return ResponseEntity.status(HttpStatus.CREATED).body(enrollmentService.enroll(user, request.internshipId()));
    }

    @GetMapping("/me")
    public ResponseEntity<List<EnrollmentResponse>> myEnrollments() {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(enrollmentService.listForUser(user.getId()));
    }

    @GetMapping("/current")
    public ResponseEntity<EnrollmentResponse> currentEnrollment() {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(EnrollmentResponse.from(enrollmentService.getActiveEnrollment(user.getId(), null)));
    }

    @GetMapping("/{enrollmentId}/days/completed")
    public ResponseEntity<Map<String, List<Integer>>> completedDays(@PathVariable Long enrollmentId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(Map.of("completedDays", enrollmentService.getCompletedDayNumbers(user.getId(), enrollmentId)));
    }

    @PostMapping("/{enrollmentId}/days/{dayNumber}/complete")
    public ResponseEntity<EnrollmentResponse> completeDay(
            @PathVariable Long enrollmentId,
            @PathVariable Integer dayNumber) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(enrollmentService.markDayComplete(user, enrollmentId, dayNumber));
    }
}
