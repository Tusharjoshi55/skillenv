package com.skillenv.api.catalog.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.catalog.entity.Internship;

public interface InternshipRepository extends JpaRepository<Internship, Long> {
    List<Internship> findByPublishedTrueOrderByIdAsc();
    Optional<Internship> findBySlug(String slug);
    boolean existsBySlug(String slug);
}
