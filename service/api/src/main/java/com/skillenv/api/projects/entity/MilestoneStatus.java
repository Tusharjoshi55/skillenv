package com.skillenv.api.projects.entity;

public enum MilestoneStatus {
    COMPLETED("Completed"),
    IN_PROGRESS("In Progress"),
    PENDING("Pending"),
    LOCKED("Locked"),
    UNDER_REVIEW("Under Review"),
    REJECTED("Rejected");

    private final String label;

    MilestoneStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
