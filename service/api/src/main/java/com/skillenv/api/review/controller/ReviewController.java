package com.skillenv.api.review.controller;

import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.service.AuthService;
import com.skillenv.api.review.dto.ReviewDecisionRequest;
import com.skillenv.api.review.service.ReviewService;

@RestController
@RequestMapping("/api/v1/reviews")
@PreAuthorize("hasAnyRole('MENTOR', 'ADMIN')")
public class ReviewController {

    private final ReviewService reviewService;
    private final AuthService authService;

    public ReviewController(ReviewService reviewService, AuthService authService) {
        this.reviewService = reviewService;
        this.authService = authService;
    }

    @GetMapping("/pending")
    public ResponseEntity<Map<String, Object>> pending() {
        return ResponseEntity.ok(reviewService.listPending());
    }

    @PostMapping("/tasks/{submissionId}")
    public ResponseEntity<Map<String, Object>> reviewTask(
            @PathVariable Long submissionId,
            @Valid @RequestBody ReviewDecisionRequest request) {
        User reviewer = authService.getCurrentUser();
        return ResponseEntity.ok(reviewService.reviewTask(reviewer, submissionId, request));
    }

    @PostMapping("/milestones/{progressId}")
    public ResponseEntity<Map<String, Object>> reviewMilestone(
            @PathVariable Long progressId,
            @Valid @RequestBody ReviewDecisionRequest request) {
        User reviewer = authService.getCurrentUser();
        return ResponseEntity.ok(reviewService.reviewMilestone(reviewer, progressId, request));
    }

    @PostMapping("/projects/{submissionId}")
    public ResponseEntity<Map<String, Object>> reviewProject(
            @PathVariable Long submissionId,
            @Valid @RequestBody ReviewDecisionRequest request) {
        User reviewer = authService.getCurrentUser();
        return ResponseEntity.ok(reviewService.reviewProject(reviewer, submissionId, request));
    }
}
