package com.skillenv.api.identity.dto;

public record GoogleAuthRequest(
        String idToken,
        String email,
        String fullName,
        String avatarUrl,
        boolean rememberMe
) {
}
