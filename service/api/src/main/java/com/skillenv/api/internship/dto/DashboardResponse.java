package com.skillenv.api.internship.dto;

import java.time.LocalDate;
import java.util.List;

public record DashboardResponse(
        String studentName,
        LocalDate today,
        boolean hasActiveInternship,
        List<StatCard> dashboardStats,
        CurrentInternshipSummary currentInternship,
        List<RecentTaskItem> recentTasks,
        List<MilestoneSummaryItem> milestones
) {
    public record StatCard(String title, String value, String description) {
    }

    public record CurrentInternshipSummary(
            Long enrollmentId,
            Long internshipId,
            String title,
            String difficulty,
            String duration,
            List<String> skills,
            String status,
            int progressPercent,
            int currentDay,
            int totalDays,
            int completedMilestones,
            int totalMilestones
    ) {
    }

    public record RecentTaskItem(
            Long id,
            String title,
            String category,
            String status,
            String day
    ) {
    }

    public record MilestoneSummaryItem(
            Long id,
            String title,
            String status
    ) {
    }
}
