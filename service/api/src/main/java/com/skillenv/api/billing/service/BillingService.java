package com.skillenv.api.billing.service;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.billing.dto.PaymentStatusResponse;
import com.skillenv.api.billing.entity.Payment;
import com.skillenv.api.billing.repository.PaymentRepository;
import com.skillenv.api.catalog.entity.Internship;
import com.skillenv.api.catalog.service.InternshipCatalogService;
import com.skillenv.api.common.exception.BadRequestException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.credential.entity.OfferLetter;
import com.skillenv.api.credential.service.OfferLetterService;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.internship.repository.EnrollmentRepository;
import com.skillenv.api.internship.service.EnrollmentService;
import com.skillenv.api.notification.service.NotificationService;

@Service
public class BillingService {

    private final PaymentRepository paymentRepository;
    private final InternshipCatalogService catalogService;
    private final EnrollmentRepository enrollmentRepository;
    private final EnrollmentService enrollmentService;
    private final OfferLetterService offerLetterService;
    private final NotificationService notificationService;
    private final boolean paymentRequired;
    private final BigDecimal defaultFee;
    private final String defaultCurrency;
    private final String upiId;
    private final String merchantName;
    private final String qrImageUrl;

    public BillingService(
            PaymentRepository paymentRepository,
            InternshipCatalogService catalogService,
            EnrollmentRepository enrollmentRepository,
            EnrollmentService enrollmentService,
            OfferLetterService offerLetterService,
            NotificationService notificationService,
            @Value("${app.certificate.payment-required:true}") boolean paymentRequired,
            @Value("${app.certificate.fee-amount:499.00}") BigDecimal defaultFee,
            @Value("${app.certificate.fee-currency:INR}") String defaultCurrency,
            @Value("${app.billing.upi-id:your-upi-id@okaxis}") String upiId,
            @Value("${app.billing.merchant-name:Skillenv}") String merchantName,
            @Value("${app.billing.qr-image-url:/images/gpay-qr.png}") String qrImageUrl) {
        this.paymentRepository = paymentRepository;
        this.catalogService = catalogService;
        this.enrollmentRepository = enrollmentRepository;
        this.enrollmentService = enrollmentService;
        this.offerLetterService = offerLetterService;
        this.notificationService = notificationService;
        this.paymentRequired = paymentRequired;
        this.defaultFee = defaultFee;
        this.defaultCurrency = defaultCurrency;
        this.upiId = upiId;
        this.merchantName = merchantName;
        this.qrImageUrl = qrImageUrl;
    }

    public Map<String, Object> getPublicConfig() {
        return Map.of(
                "provider", "GOOGLE_PAY_UPI",
                "upiId", upiId,
                "merchantName", merchantName,
                "qrImageUrl", qrImageUrl,
                "paymentRequired", paymentRequired,
                "currency", defaultCurrency,
                "defaultFee", defaultFee
        );
    }

    @Transactional(readOnly = true)
    public List<PaymentStatusResponse> listMyPayments(User user) {
        return paymentRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PaymentStatusResponse getStatus(User user, Long internshipId) {
        if (internshipId != null) {
            Internship internship = catalogService.getEntityById(internshipId);
            Payment p = paymentRepository
                    .findFirstByUserIdAndInternshipIdOrderByCreatedAtDesc(user.getId(), internshipId)
                    .orElse(null);
            if (p != null) {
                return toResponse(p);
            }
            BigDecimal fee = internship.getCertificationFee() != null ? internship.getCertificationFee() : defaultFee;
            return new PaymentStatusResponse(
                    null, null, internship.getId(), internship.getTitle(),
                    user.getEmail(), user.getFullName(), fee, defaultCurrency,
                    paymentRequired ? "pending" : "not-required", "GOOGLE_PAY_UPI",
                    null, null, null, null, buildUpiPayload(fee, internship.getTitle(), null), null, null, null
            );
        }

        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), null);
        Payment payment = paymentRepository.findFirstByEnrollmentIdOrderByCreatedAtDesc(enrollment.getId())
                .or(() -> paymentRepository.findFirstByUserIdAndInternshipIdOrderByCreatedAtDesc(
                        user.getId(), enrollment.getInternship().getId()))
                .orElse(null);
        if (payment == null) {
            BigDecimal fee = enrollment.getInternship().getCertificationFee() != null
                    ? enrollment.getInternship().getCertificationFee()
                    : defaultFee;
            return new PaymentStatusResponse(
                    null, enrollment.getId(), enrollment.getInternship().getId(),
                    enrollment.getInternship().getTitle(), user.getEmail(), user.getFullName(),
                    fee, defaultCurrency, paymentRequired ? "pending" : "not-required",
                    "GOOGLE_PAY_UPI", null, null, null, null,
                    buildUpiPayload(fee, enrollment.getInternship().getTitle(), null), null, null, null
            );
        }
        return toResponse(payment);
    }

    /**
     * Step 1 of Course Flow: User selects a course (signed in with Google or email) and initiates payment.
     * Creates a Google Pay / UPI QR order BEFORE enrollment.
     */
    @Transactional
    public PaymentStatusResponse createCheckout(User user, Long internshipId) {
        Internship internship = internshipId != null
                ? catalogService.getEntityById(internshipId)
                : enrollmentService.getActiveEnrollment(user.getId(), null).getInternship();

        Enrollment existingEnrollment = enrollmentRepository
                .findByUserIdAndInternshipId(user.getId(), internship.getId())
                .orElse(null);

        if (!paymentRequired) {
            Enrollment enrolled = existingEnrollment != null
                    ? existingEnrollment
                    : enrollmentService.enrollAndGetEntity(user, internship.getId());
            offerLetterService.ensureOfferLetter(user, enrolled);
            return new PaymentStatusResponse(
                    null, enrolled.getId(), internship.getId(), internship.getTitle(),
                    user.getEmail(), user.getFullName(), BigDecimal.ZERO, defaultCurrency,
                    "not-required", "NONE", null, null, null, null, null, null, LocalDateTime.now(), LocalDateTime.now()
            );
        }

        Payment existing = paymentRepository
                .findFirstByUserIdAndInternshipIdOrderByCreatedAtDesc(user.getId(), internship.getId())
                .orElse(null);
        if (existing != null && ("PAID".equalsIgnoreCase(existing.getStatus())
                || "PENDING_VERIFICATION".equalsIgnoreCase(existing.getStatus()))) {
            return toResponse(existing);
        }

        BigDecimal fee = internship.getCertificationFee() != null ? internship.getCertificationFee() : defaultFee;
        String txRef = "PAY-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();

        Payment payment = existing != null && "PENDING".equalsIgnoreCase(existing.getStatus())
                ? existing
                : new Payment();
        payment.setUser(user);
        payment.setInternship(internship);
        payment.setEnrollment(existingEnrollment);
        payment.setAmount(fee);
        payment.setCurrency(defaultCurrency);
        payment.setStatus("PENDING");
        payment.setProvider("GOOGLE_PAY_UPI");
        payment.setTransactionRef(txRef);
        payment.setRejectionReason(null);
        payment.setQrPayload(buildUpiPayload(fee, internship.getTitle(), txRef));

        return toResponse(paymentRepository.save(payment));
    }

    /**
     * Step 2 of Google Pay QR flow: User pays by scanning QR and submits their 12-digit UTR / reference.
     */
    @Transactional
    public PaymentStatusResponse submitUpiPayment(
            User user,
            String transactionRef,
            String upiUtr,
            String payerName,
            String note) {
        if (upiUtr == null || upiUtr.trim().length() < 6) {
            throw new BadRequestException("Enter a valid Google Pay / UPI transaction reference (UTR).");
        }
        Payment payment = paymentRepository.findByTransactionRef(transactionRef.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Payment order not found."));
        if (!payment.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You do not own this payment order.");
        }
        if ("PAID".equalsIgnoreCase(payment.getStatus())) {
            return toResponse(payment);
        }

        payment.setUpiUtr(upiUtr.trim());
        payment.setPayerName(payerName != null && !payerName.isBlank() ? payerName.trim() : user.getFullName());
        payment.setPaymentNote(note != null ? note.trim() : null);
        payment.setStatus("PENDING_VERIFICATION");
        payment.setRejectionReason(null);
        Payment saved = paymentRepository.save(payment);

        notificationService.create(
                user,
                "Payment submitted for verification",
                "We received your Google Pay UTR (" + saved.getUpiUtr() + "). Once verified, you'll be enrolled and receive your offer letter immediately.",
                "BILLING"
        );
        return toResponse(saved);
    }

    /**
     * Admin verifies Google Pay UPI payment. Approval auto-enrolls user & issues personalized Offer Letter!
     */
    @Transactional
    public Map<String, Object> verifyPaymentByAdmin(User admin, Long paymentId, boolean approve, String reason) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found."));

        payment.setVerifiedBy(admin);
        payment.setVerifiedAt(LocalDateTime.now());

        if (!approve) {
            payment.setStatus("REJECTED");
            payment.setRejectionReason(reason != null && !reason.isBlank() ? reason.trim() : "UPI reference could not be verified.");
            paymentRepository.save(payment);
            notificationService.create(
                    payment.getUser(),
                    "Payment verification failed",
                    payment.getRejectionReason(),
                    "BILLING"
            );
            return Map.of("payment", toResponse(payment), "offerCode", "");
        }

        payment.setStatus("PAID");
        payment.setPaidAt(LocalDateTime.now());
        payment.setRejectionReason(null);

        Enrollment enrollment = payment.getEnrollment();
        if (enrollment == null && payment.getInternship() != null) {
            enrollment = enrollmentRepository
                    .findByUserIdAndInternshipId(payment.getUser().getId(), payment.getInternship().getId())
                    .orElseGet(() -> enrollmentService.enrollAndGetEntity(payment.getUser(), payment.getInternship().getId()));
            payment.setEnrollment(enrollment);
        }
        paymentRepository.save(payment);

        String offerCode = "";
        if (enrollment != null) {
            OfferLetter offer = offerLetterService.ensureOfferLetter(payment.getUser(), enrollment);
            offerCode = offer.getOfferCode();
        }

        notificationService.create(
                payment.getUser(),
                "Payment verified & Offer Letter issued!",
                "Your payment for " + (payment.getInternship() != null ? payment.getInternship().getTitle() : "internship")
                        + " is verified. Download your offer letter now!",
                "BILLING"
        );

        return Map.of("payment", toResponse(payment), "offerCode", offerCode);
    }

    /**
     * Legacy sandbox confirmation kept for quick local testing when needed.
     */
    @Transactional
    public PaymentStatusResponse confirmPayment(User user, String transactionRef) {
        Payment payment = paymentRepository.findByTransactionRef(transactionRef.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Payment order not found."));
        if (!payment.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You do not own this payment order.");
        }
        payment.setStatus("PAID");
        payment.setPaidAt(LocalDateTime.now());
        Enrollment enrollment = payment.getEnrollment();
        if (enrollment == null && payment.getInternship() != null) {
            enrollment = enrollmentRepository
                    .findByUserIdAndInternshipId(user.getId(), payment.getInternship().getId())
                    .orElseGet(() -> enrollmentService.enrollAndGetEntity(user, payment.getInternship().getId()));
            payment.setEnrollment(enrollment);
        }
        Payment saved = paymentRepository.save(payment);
        if (enrollment != null) {
            offerLetterService.ensureOfferLetter(user, enrollment);
        }
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PaymentStatusResponse> listPendingForAdmin() {
        return paymentRepository.findByStatusOrderByCreatedAtDesc("PENDING_VERIFICATION")
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PaymentStatusResponse> listAllForAdmin() {
        return paymentRepository.findAll()
                .stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(this::toResponse)
                .toList();
    }

    private String buildUpiPayload(BigDecimal amount, String note, String txRef) {
        String encodedName = URLEncoder.encode(merchantName, StandardCharsets.UTF_8);
        String encodedNote = URLEncoder.encode("Skillenv " + (note != null ? note : "Internship"), StandardCharsets.UTF_8);
        String base = "upi://pay?pa=" + upiId + "&pn=" + encodedName + "&am=" + amount + "&cu=" + defaultCurrency + "&tn=" + encodedNote;
        if (txRef != null && !txRef.isBlank()) {
            base += "&tr=" + txRef;
        }
        return base;
    }

    private PaymentStatusResponse toResponse(Payment p) {
        return new PaymentStatusResponse(
                p.getId(),
                p.getEnrollment() != null ? p.getEnrollment().getId() : null,
                p.getInternship() != null ? p.getInternship().getId() : null,
                p.getInternship() != null ? p.getInternship().getTitle() : null,
                p.getUser().getEmail(),
                p.getUser().getFullName(),
                p.getAmount(),
                p.getCurrency(),
                p.getStatus().toLowerCase(),
                p.getProvider(),
                p.getTransactionRef(),
                p.getUpiUtr(),
                p.getPayerName(),
                p.getPaymentNote(),
                p.getQrPayload(),
                p.getRejectionReason(),
                p.getPaidAt(),
                p.getCreatedAt()
        );
    }
}
