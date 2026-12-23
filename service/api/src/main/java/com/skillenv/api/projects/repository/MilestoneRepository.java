package com.skillenv.api.projects.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.projects.entity.Milestone;

public interface MilestoneRepository extends JpaRepository<Milestone, Long> {
    List<Milestone> findByInternshipIdOrderBySequenceOrderAsc(Long internshipId);
    long countByInternshipId(Long internshipId);
}
