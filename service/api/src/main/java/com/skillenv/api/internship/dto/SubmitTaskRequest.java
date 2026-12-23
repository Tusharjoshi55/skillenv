package com.skillenv.api.internship.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SubmitTaskRequest(
        @NotBlank(message = "GitHub repository URL is required.")
        @Size(max = 500)
        String githubUrl,

        @Size(max = 2000)
        String notes
) {
}
