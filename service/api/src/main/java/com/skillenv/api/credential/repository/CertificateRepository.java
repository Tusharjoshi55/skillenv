package com.skillenv.api.credential.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.credential.entity.Certificate;

public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    Optional<Certificate> findByEnrollmentId(Long enrollmentId);
    Optional<Certificate> findByCertificateIdIgnoreCase(String certificateId);
}
