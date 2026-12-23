package com.skillenv.api.projects.dto;

import java.time.LocalDateTime;
import java.util.List;

public record ProjectResponse(
        Long id,
        Long internshipId,
        String title,
        String description,
        String domain,
        String difficulty,
        String duration,
        String status,
        List<String> technologies,
        List<String> requirements,
        List<String> deliverables,
        boolean finalProject,
        Long submissionId,
        String githubUrl,
        String documentationUrl,
        String notes,
        String reviewFeedback,
        String aiEvaluationStatus,
        String aiEvaluationSummary,
        LocalDateTime submittedAt,
        LocalDateTime reviewedAt
) {
}
