package com.skillenv.api.billing.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.billing.dto.PaymentStatusResponse;
import com.skillenv.api.billing.entity.Payment;
import com.skillenv.api.billing.repository.PaymentRepository;
import com.skillenv.api.common.exception.BadRequestException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.credential.service.CertificateService;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.internship.service.EnrollmentService;
import com.skillenv.api.notification.service.NotificationService;

@Service
public class BillingService {

    private final PaymentRepository paymentRepository;
    private final EnrollmentService enrollmentService;
    private final CertificateService certificateService;
    private final NotificationService notificationService;
    private final boolean paymentRequired;
    private final BigDecimal defaultFee;
    private final String defaultCurrency;

    public BillingService(
            PaymentRepository paymentRepository,
            EnrollmentService enrollmentService,
            CertificateService certificateService,
            NotificationService notificationService,
            @Value("${app.certificate.payment-required:true}") boolean paymentRequired,
            @Value("${app.certificate.fee-amount:499.00}") BigDecimal defaultFee,
            @Value("${app.certificate.fee-currency:INR}") String defaultCurrency) {
        this.paymentRepository = paymentRepository;
        this.enrollmentService = enrollmentService;
        this.certificateService = certificateService;
        this.notificationService = notificationService;
        this.paymentRequired = paymentRequired;
        this.defaultFee = defaultFee;
        this.defaultCurrency = defaultCurrency;
    }

    @Transactional(readOnly = true)
    public PaymentStatusResponse getStatus(User user, Long internshipId) {
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), internshipId);
        if (!paymentRequired) {
            return new PaymentStatusResponse(null, enrollment.getId(), BigDecimal.ZERO, defaultCurrency, "not-required", "NONE", null, null);
        }
        Payment payment = paymentRepository.findFirstByEnrollmentIdOrderByCreatedAtDesc(enrollment.getId()).orElse(null);
        if (payment == null) {
            BigDecimal fee = enrollment.getInternship().getCertificationFee() != null
                    ? enrollment.getInternship().getCertificationFee()
                    : defaultFee;
            return new PaymentStatusResponse(null, enrollment.getId(), fee, defaultCurrency, "pending", "SANDBOX", null, null);
        }
        return toResponse(payment);
    }

    @Transactional
    public PaymentStatusResponse createCheckout(User user, Long internshipId) {
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), internshipId);
        if (!paymentRequired) {
            return new PaymentStatusResponse(null, enrollment.getId(), BigDecimal.ZERO, defaultCurrency, "not-required", "NONE", null, null);
        }
        if (!certificateService.isEligible(enrollment)) {
            throw new BadRequestException("Complete your internship requirements before proceeding to payment.");
        }
        if (paymentRepository.existsByEnrollmentIdAndStatus(enrollment.getId(), "PAID")) {
            Payment paid = paymentRepository.findFirstByEnrollmentIdOrderByCreatedAtDesc(enrollment.getId()).orElseThrow();
            return toResponse(paid);
        }

        BigDecimal fee = enrollment.getInternship().getCertificationFee() != null
                ? enrollment.getInternship().getCertificationFee()
                : defaultFee;

        Payment payment = new Payment();
        payment.setUser(user);
        payment.setEnrollment(enrollment);
        payment.setAmount(fee);
        payment.setCurrency(defaultCurrency);
        payment.setStatus("PENDING");
        payment.setProvider("SANDBOX");
        payment.setTransactionRef("PAY-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase());
        return toResponse(paymentRepository.save(payment));
    }

    @Transactional
    public PaymentStatusResponse confirmPayment(User user, String transactionRef) {
        Payment payment = paymentRepository.findByTransactionRef(transactionRef.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Payment order not found."));
        if (!payment.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You do not own this payment order.");
        }
        payment.setStatus("PAID");
        payment.setPaidAt(LocalDateTime.now());
        Payment saved = paymentRepository.save(payment);

        notificationService.create(
                user,
                "Payment confirmed",
                "Your certification payment (" + saved.getCurrency() + " " + saved.getAmount() + ") has been recorded.",
                "BILLING"
        );
        return toResponse(saved);
    }

    private PaymentStatusResponse toResponse(Payment p) {
        return new PaymentStatusResponse(
                p.getId(),
                p.getEnrollment().getId(),
                p.getAmount(),
                p.getCurrency(),
                p.getStatus().toLowerCase(),
                p.getProvider(),
                p.getTransactionRef(),
                p.getPaidAt()
        );
    }
}
