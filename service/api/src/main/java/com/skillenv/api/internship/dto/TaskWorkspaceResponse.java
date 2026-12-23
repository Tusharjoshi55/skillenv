package com.skillenv.api.internship.dto;

import java.util.List;

public record TaskWorkspaceResponse(
        TaskSummary summary,
        List<TaskResponse> tasks
) {
    public record TaskSummary(
            long totalTasks,
            long pending,
            long inProgress,
            long submitted,
            long approved,
            long rejected
    ) {
    }
}
