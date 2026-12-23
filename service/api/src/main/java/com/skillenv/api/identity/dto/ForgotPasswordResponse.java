package com.skillenv.api.identity.dto;

public record ForgotPasswordResponse(
        String message,
        String resetTokenPreview
) {
}
