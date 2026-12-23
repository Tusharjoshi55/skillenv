package com.skillenv.api.review.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReviewDecisionRequest(
        @NotBlank(message = "Decision is required (APPROVED, REJECTED, UNDER_REVIEW, CHANGES_REQUIRED).")
        String decision,

        @Min(0) @Max(100)
        Integer score,

        @Size(max = 2000)
        String feedback
) {
}
