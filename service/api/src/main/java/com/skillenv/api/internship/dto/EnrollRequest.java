package com.skillenv.api.internship.dto;

import jakarta.validation.constraints.NotNull;

public record EnrollRequest(@NotNull(message = "Internship ID is required.") Long internshipId) {
}
