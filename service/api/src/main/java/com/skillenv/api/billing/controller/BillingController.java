package com.skillenv.api.billing.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.billing.dto.PaymentStatusResponse;
import com.skillenv.api.billing.service.BillingService;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.service.AuthService;

@RestController
@RequestMapping("/api/v1/billing")
public class BillingController {

    private final BillingService billingService;
    private final AuthService authService;

    public BillingController(BillingService billingService, AuthService authService) {
        this.billingService = billingService;
        this.authService = authService;
    }

    @GetMapping("/config")
    public ResponseEntity<Map<String, Object>> config() {
        return ResponseEntity.ok(billingService.getPublicConfig());
    }

    @GetMapping("/my")
    public ResponseEntity<List<PaymentStatusResponse>> myPayments() {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(billingService.listMyPayments(user));
    }

    @GetMapping("/status")
    public ResponseEntity<PaymentStatusResponse> status(@RequestParam(required = false) Long internshipId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(billingService.getStatus(user, internshipId));
    }

    @PostMapping("/checkout")
    public ResponseEntity<PaymentStatusResponse> checkout(@RequestParam(required = false) Long internshipId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(billingService.createCheckout(user, internshipId));
    }

    @PostMapping("/submit-upi")
    public ResponseEntity<PaymentStatusResponse> submitUpi(@RequestBody SubmitUpiRequest request) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(billingService.submitUpiPayment(
                user, request.transactionRef(), request.upiUtr(), request.payerName(), request.note()
        ));
    }

    @PostMapping("/confirm")
    public ResponseEntity<PaymentStatusResponse> confirm(@RequestParam String transactionRef) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(billingService.confirmPayment(user, transactionRef));
    }

    @GetMapping("/admin/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PaymentStatusResponse>> adminPending() {
        return ResponseEntity.ok(billingService.listPendingForAdmin());
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PaymentStatusResponse>> adminAll() {
        return ResponseEntity.ok(billingService.listAllForAdmin());
    }

    @PostMapping("/admin/{paymentId}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> adminVerify(
            @PathVariable Long paymentId,
            @RequestBody VerifyPaymentRequest request) {
        User admin = authService.getCurrentUser();
        return ResponseEntity.ok(billingService.verifyPaymentByAdmin(
                admin, paymentId, request.approve(), request.reason()
        ));
    }

    public record SubmitUpiRequest(String transactionRef, String upiUtr, String payerName, String note) {
    }

    public record VerifyPaymentRequest(boolean approve, String reason) {
    }
}
