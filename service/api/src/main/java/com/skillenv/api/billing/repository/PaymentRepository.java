package com.skillenv.api.billing.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.billing.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findFirstByEnrollmentIdOrderByCreatedAtDesc(Long enrollmentId);
    Optional<Payment> findByTransactionRef(String transactionRef);
    boolean existsByEnrollmentIdAndStatus(Long enrollmentId, String status);
}
