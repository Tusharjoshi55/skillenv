package com.skillenv.api.projects.dto;

import java.time.LocalDateTime;
import java.util.List;

public record MilestoneResponse(
        Long id,
        Integer sequenceOrder,
        String title,
        String description,
        String duration,
        String status,
        int progress,
        int requiredTasks,
        int completedTasks,
        List<String> dependencies,
        List<String> requirements,
        String submissionStatus,
        String reviewMessage,
        Long progressId,
        LocalDateTime submittedAt,
        LocalDateTime reviewedAt
) {
}
