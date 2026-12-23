package com.skillenv.api.credential.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record CertificateVerificationResponse(
        boolean valid,
        boolean revoked,
        String certificateId,
        String studentName,
        String internshipName,
        String domain,
        String duration,
        LocalDate startDate,
        LocalDate endDate,
        LocalDateTime issuedAt,
        String message
) {
}
