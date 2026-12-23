package com.skillenv.api.internship.dto;

import java.time.LocalDateTime;
import java.util.List;

public record TaskResponse(
        Long id,
        Long internshipId,
        Integer day,
        String title,
        String category,
        String difficulty,
        String duration,
        String status,
        String description,
        List<String> requirements,
        String submissionType,
        Long submissionId,
        String githubUrl,
        String notes,
        String reviewFeedback,
        LocalDateTime submittedAt,
        LocalDateTime reviewedAt
) {
}
