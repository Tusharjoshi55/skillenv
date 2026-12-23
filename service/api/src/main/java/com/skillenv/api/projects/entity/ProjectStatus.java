package com.skillenv.api.projects.entity;

public enum ProjectStatus {
    NOT_STARTED("Not Started"),
    IN_PROGRESS("In Progress"),
    SUBMITTED("Submitted"),
    UNDER_REVIEW("Under Review"),
    APPROVED("Approved"),
    CHANGES_REQUIRED("Changes Required");

    private final String label;

    ProjectStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static ProjectStatus fromLabelOrName(String raw) {
        for (ProjectStatus status : values()) {
            if (status.name().equalsIgnoreCase(raw) || status.label.equalsIgnoreCase(raw)) {
                return status;
            }
        }
        return null;
    }
}
