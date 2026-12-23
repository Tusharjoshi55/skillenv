package com.skillenv.api.projects.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SubmitProjectRequest(
        @NotBlank(message = "GitHub repository URL is required.")
        @Size(max = 500)
        String githubUrl,

        @NotBlank(message = "Documentation URL is required.")
        @Size(max = 500)
        String documentationUrl,

        @Size(max = 2000)
        String notes
) {
}
