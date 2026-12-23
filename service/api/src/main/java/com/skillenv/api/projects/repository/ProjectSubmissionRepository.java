package com.skillenv.api.projects.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.projects.entity.ProjectStatus;
import com.skillenv.api.projects.entity.ProjectSubmission;

public interface ProjectSubmissionRepository extends JpaRepository<ProjectSubmission, Long> {
    List<ProjectSubmission> findByEnrollmentId(Long enrollmentId);
    Optional<ProjectSubmission> findByEnrollmentIdAndProjectId(Long enrollmentId, Long projectId);
    List<ProjectSubmission> findByStatusOrderBySubmittedAtAsc(ProjectStatus status);
}
