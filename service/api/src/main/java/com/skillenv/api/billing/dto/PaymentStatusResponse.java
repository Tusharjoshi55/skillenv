package com.skillenv.api.billing.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentStatusResponse(
        Long paymentId,
        Long enrollmentId,
        BigDecimal amount,
        String currency,
        String status,
        String provider,
        String transactionRef,
        LocalDateTime paidAt
) {
}
