package com.skillenv.api.credential.dto;

import java.util.List;

public record CertificateResponse(
        String studentName,
        String internshipName,
        String domain,
        String duration,
        String startDate,
        String endDate,
        String certificateId,
        boolean issued,
        boolean eligible,
        int progressPercent,
        String paymentStatus,
        List<CertificateRequirementItem> requirements
) {
    public record CertificateRequirementItem(
            String id,
            String title,
            String description,
            String status
    ) {
    }
}
