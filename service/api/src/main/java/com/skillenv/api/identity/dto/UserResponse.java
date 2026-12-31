package com.skillenv.api.identity.dto;

import java.time.LocalDateTime;

import com.skillenv.api.identity.entity.Role;
import com.skillenv.api.identity.entity.User;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        Role role,
        String bio,
        String githubUsername,
        boolean githubConnected,
        LocalDateTime githubConnectedAt,
        String linkedinUrl,
        String avatarUrl,
        String authProvider,
        LocalDateTime createdAt
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getBio(),
                user.getGithubUsername(),
                user.getGithubUsername() != null && !user.getGithubUsername().isBlank(),
                user.getGithubConnectedAt(),
                user.getLinkedinUrl(),
                user.getAvatarUrl(),
                user.getAuthProvider(),
                user.getCreatedAt()
        );
    }
}
