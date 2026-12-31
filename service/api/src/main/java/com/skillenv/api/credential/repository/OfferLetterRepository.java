package com.skillenv.api.credential.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.credential.entity.OfferLetter;

public interface OfferLetterRepository extends JpaRepository<OfferLetter, Long> {
    List<OfferLetter> findByUserIdOrderByIssuedAtDesc(Long userId);
    Optional<OfferLetter> findByEnrollmentId(Long enrollmentId);
    Optional<OfferLetter> findByOfferCodeIgnoreCase(String offerCode);
}
