package com.skillenv.api.identity.dto;

import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
        String fullName,

        @Size(max = 500, message = "Bio must be at most 500 characters.")
        String bio,

        @Size(max = 100, message = "GitHub username must be at most 100 characters.")
        String githubUsername,

        @Size(max = 255, message = "LinkedIn URL must be at most 255 characters.")
        String linkedinUrl
) {
}
