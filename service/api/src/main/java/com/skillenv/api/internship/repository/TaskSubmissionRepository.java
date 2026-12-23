package com.skillenv.api.internship.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.internship.entity.TaskStatus;
import com.skillenv.api.internship.entity.TaskSubmission;

public interface TaskSubmissionRepository extends JpaRepository<TaskSubmission, Long> {
    List<TaskSubmission> findByEnrollmentId(Long enrollmentId);
    Optional<TaskSubmission> findByEnrollmentIdAndTaskId(Long enrollmentId, Long taskId);
    long countByEnrollmentIdAndStatus(Long enrollmentId, TaskStatus status);
    List<TaskSubmission> findByStatusOrderBySubmittedAtAsc(TaskStatus status);
}
