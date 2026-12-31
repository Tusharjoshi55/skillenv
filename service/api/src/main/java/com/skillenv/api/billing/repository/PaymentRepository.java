package com.skillenv.api.billing.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.billing.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findFirstByEnrollmentIdOrderByCreatedAtDesc(Long enrollmentId);
    Optional<Payment> findFirstByUserIdAndInternshipIdOrderByCreatedAtDesc(Long userId, Long internshipId);
    Optional<Payment> findByTransactionRef(String transactionRef);
    boolean existsByEnrollmentIdAndStatus(Long enrollmentId, String status);
    boolean existsByUserIdAndInternshipIdAndStatus(Long userId, Long internshipId, String status);
    List<Payment> findByStatusOrderByCreatedAtDesc(String status);
    List<Payment> findByUserIdOrderByCreatedAtDesc(Long userId);
    long countByStatus(String status);
}
