package com.skillenv.api.internship.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.internship.entity.EnrollmentStatus;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Enrollment> findByUserIdAndInternshipId(Long userId, Long internshipId);
    Optional<Enrollment> findFirstByUserIdAndStatusOrderByCreatedAtDesc(Long userId, EnrollmentStatus status);
    Optional<Enrollment> findByIdAndUserId(Long id, Long userId);
}
