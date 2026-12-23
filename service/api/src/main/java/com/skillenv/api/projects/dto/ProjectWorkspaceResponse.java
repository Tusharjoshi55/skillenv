package com.skillenv.api.projects.dto;

import java.util.List;

public record ProjectWorkspaceResponse(
        ProjectSummary summary,
        List<ProjectResponse> projects
) {
    public record ProjectSummary(
            long totalProjects,
            long inProgress,
            long submitted,
            long approved
    ) {
    }
}
