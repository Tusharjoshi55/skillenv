package com.skillenv.api.internship.entity;

public enum TaskStatus {
    PENDING("Pending"),
    IN_PROGRESS("In Progress"),
    SUBMITTED("Submitted"),
    APPROVED("Approved"),
    REJECTED("Rejected");

    private final String label;

    TaskStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static TaskStatus fromLabelOrName(String raw) {
        for (TaskStatus status : values()) {
            if (status.name().equalsIgnoreCase(raw) || status.label.equalsIgnoreCase(raw)) {
                return status;
            }
        }
        return null;
    }
}
