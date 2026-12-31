package com.skillenv.api.billing.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentStatusResponse(
        Long paymentId,
        Long enrollmentId,
        Long internshipId,
        String internshipTitle,
        String userEmail,
        String userName,
        BigDecimal amount,
        String currency,
        String status,
        String provider,
        String transactionRef,
        String upiUtr,
        String payerName,
        String paymentNote,
        String qrPayload,
        String rejectionReason,
        LocalDateTime paidAt,
        LocalDateTime createdAt
) {
}
