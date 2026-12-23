package com.skillenv.api.projects.dto;

import java.util.List;

public record MilestoneWorkspaceResponse(
        String internshipTitle,
        int overallProgress,
        int completedMilestones,
        int totalMilestones,
        int completedRequirements,
        boolean eligibleForCompletion,
        List<MilestoneResponse> milestones
) {
}
