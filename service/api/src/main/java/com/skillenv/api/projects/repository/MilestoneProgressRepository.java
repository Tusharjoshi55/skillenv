package com.skillenv.api.projects.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.projects.entity.MilestoneProgress;
import com.skillenv.api.projects.entity.MilestoneStatus;

public interface MilestoneProgressRepository extends JpaRepository<MilestoneProgress, Long> {
    List<MilestoneProgress> findByEnrollmentIdOrderByMilestoneSequenceOrderAsc(Long enrollmentId);
    Optional<MilestoneProgress> findByEnrollmentIdAndMilestoneId(Long enrollmentId, Long milestoneId);
    long countByEnrollmentIdAndStatus(Long enrollmentId, MilestoneStatus status);
    List<MilestoneProgress> findByStatusOrderBySubmittedAtAsc(MilestoneStatus status);
}
