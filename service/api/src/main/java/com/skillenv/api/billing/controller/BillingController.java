package com.skillenv.api.billing.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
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

    @PostMapping("/confirm")
    public ResponseEntity<PaymentStatusResponse> confirm(@RequestParam String transactionRef) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(billingService.confirmPayment(user, transactionRef));
    }
}
