package com.skillenv.api.review.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.common.exception.BadRequestException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.internship.entity.TaskStatus;
import com.skillenv.api.internship.entity.TaskSubmission;
import com.skillenv.api.internship.repository.TaskSubmissionRepository;
import com.skillenv.api.notification.service.NotificationService;
import com.skillenv.api.projects.entity.MilestoneProgress;
import com.skillenv.api.projects.entity.MilestoneStatus;
import com.skillenv.api.projects.entity.ProjectStatus;
import com.skillenv.api.projects.entity.ProjectSubmission;
import com.skillenv.api.projects.repository.MilestoneProgressRepository;
import com.skillenv.api.projects.repository.ProjectSubmissionRepository;
import com.skillenv.api.review.dto.ReviewDecisionRequest;
import com.skillenv.api.review.entity.ReviewRecord;
import com.skillenv.api.review.repository.ReviewRecordRepository;

@Service
public class ReviewService {

    private final ReviewRecordRepository reviewRecordRepository;
    private final TaskSubmissionRepository taskSubmissionRepository;
    private final MilestoneProgressRepository milestoneProgressRepository;
    private final ProjectSubmissionRepository projectSubmissionRepository;
    private final NotificationService notificationService;

    public ReviewService(
            ReviewRecordRepository reviewRecordRepository,
            TaskSubmissionRepository taskSubmissionRepository,
            MilestoneProgressRepository milestoneProgressRepository,
            ProjectSubmissionRepository projectSubmissionRepository,
            NotificationService notificationService) {
        this.reviewRecordRepository = reviewRecordRepository;
        this.taskSubmissionRepository = taskSubmissionRepository;
        this.milestoneProgressRepository = milestoneProgressRepository;
        this.projectSubmissionRepository = projectSubmissionRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> listPending() {
        List<Map<String, Object>> tasks = taskSubmissionRepository.findByStatusOrderBySubmittedAtAsc(TaskStatus.SUBMITTED)
                .stream()
                .map(s -> Map.<String, Object>of(
                        "submissionId", s.getId(),
                        "studentEmail", s.getEnrollment().getUser().getEmail(),
                        "taskTitle", s.getTask().getTitle(),
                        "githubUrl", s.getGithubUrl() != null ? s.getGithubUrl() : "",
                        "submittedAt", s.getSubmittedAt() != null ? s.getSubmittedAt().toString() : ""
                ))
                .toList();

        List<Map<String, Object>> milestones = milestoneProgressRepository
                .findByStatusOrderBySubmittedAtAsc(MilestoneStatus.UNDER_REVIEW)
                .stream()
                .map(mp -> Map.<String, Object>of(
                        "progressId", mp.getId(),
                        "studentEmail", mp.getEnrollment().getUser().getEmail(),
                        "milestoneTitle", mp.getMilestone().getTitle(),
                        "submittedAt", mp.getSubmittedAt() != null ? mp.getSubmittedAt().toString() : ""
                ))
                .toList();

        List<Map<String, Object>> projects = projectSubmissionRepository
                .findByStatusOrderBySubmittedAtAsc(ProjectStatus.SUBMITTED)
                .stream()
                .map(ps -> Map.<String, Object>of(
                        "submissionId", ps.getId(),
                        "studentEmail", ps.getEnrollment().getUser().getEmail(),
                        "projectTitle", ps.getProject().getTitle(),
                        "githubUrl", ps.getGithubUrl() != null ? ps.getGithubUrl() : "",
                        "documentationUrl", ps.getDocumentationUrl() != null ? ps.getDocumentationUrl() : "",
                        "submittedAt", ps.getSubmittedAt() != null ? ps.getSubmittedAt().toString() : ""
                ))
                .toList();

        return Map.of(
                "tasks", tasks,
                "milestones", milestones,
                "projects", projects
        );
    }

    @Transactional
    public Map<String, Object> reviewTask(User reviewer, Long submissionId, ReviewDecisionRequest request) {
        TaskSubmission submission = taskSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Task submission not found."));

        String normalized = request.decision().trim().toUpperCase();
        TaskStatus newStatus = switch (normalized) {
            case "APPROVED" -> TaskStatus.APPROVED;
            case "REJECTED" -> TaskStatus.REJECTED;
            default -> throw new BadRequestException("Task decision must be APPROVED or REJECTED.");
        };

        submission.setStatus(newStatus);
        submission.setReviewFeedback(request.feedback());
        submission.setReviewedAt(LocalDateTime.now());
        taskSubmissionRepository.save(submission);

        saveRecord("TASK", submissionId, reviewer, normalized, request.score(), request.feedback());

        if (newStatus == TaskStatus.APPROVED) {
            recalculateMilestoneProgress(submission.getEnrollment().getId());
        }

        notificationService.create(
                submission.getEnrollment().getUser(),
                "Task reviewed: " + submission.getTask().getTitle(),
                "Status: " + newStatus.getLabel() + (request.feedback() != null ? " — " + request.feedback() : ""),
                "REVIEW"
        );

        return Map.of("submissionId", submissionId, "status", newStatus.getLabel());
    }

    @Transactional
    public Map<String, Object> reviewMilestone(User reviewer, Long progressId, ReviewDecisionRequest request) {
        MilestoneProgress progress = milestoneProgressRepository.findById(progressId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone progress not found."));

        String normalized = request.decision().trim().toUpperCase();
        MilestoneStatus newStatus = switch (normalized) {
            case "APPROVED", "COMPLETED" -> MilestoneStatus.COMPLETED;
            case "REJECTED" -> MilestoneStatus.REJECTED;
            default -> throw new BadRequestException("Milestone decision must be APPROVED or REJECTED.");
        };

        progress.setStatus(newStatus);
        progress.setSubmissionStatus(newStatus == MilestoneStatus.COMPLETED ? "Approved" : "Rejected");
        progress.setReviewMessage(request.feedback() != null
                ? request.feedback()
                : (newStatus == MilestoneStatus.COMPLETED ? "Milestone approved." : "Please address review feedback."));
        progress.setReviewedAt(LocalDateTime.now());
        if (newStatus == MilestoneStatus.COMPLETED) {
            progress.setProgressPercent(100);
            progress.setCompletedTasks(progress.getMilestone().getRequiredTasks());
            unlockNextMilestone(progress);
        }
        milestoneProgressRepository.save(progress);

        saveRecord("MILESTONE", progressId, reviewer, normalized, request.score(), request.feedback());
        notificationService.create(
                progress.getEnrollment().getUser(),
                "Milestone reviewed: " + progress.getMilestone().getTitle(),
                "Status: " + newStatus.getLabel(),
                "REVIEW"
        );

        return Map.of("progressId", progressId, "status", newStatus.getLabel());
    }

    @Transactional
    public Map<String, Object> reviewProject(User reviewer, Long submissionId, ReviewDecisionRequest request) {
        ProjectSubmission submission = projectSubmissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Project submission not found."));

        String normalized = request.decision().trim().toUpperCase();
        ProjectStatus newStatus = switch (normalized) {
            case "APPROVED" -> ProjectStatus.APPROVED;
            case "UNDER_REVIEW" -> ProjectStatus.UNDER_REVIEW;
            case "CHANGES_REQUIRED", "REJECTED" -> ProjectStatus.CHANGES_REQUIRED;
            default -> throw new BadRequestException("Project decision must be APPROVED, UNDER_REVIEW, or CHANGES_REQUIRED.");
        };

        submission.setStatus(newStatus);
        submission.setReviewFeedback(request.feedback());
        submission.setReviewedAt(LocalDateTime.now());
        projectSubmissionRepository.save(submission);

        saveRecord("PROJECT", submissionId, reviewer, normalized, request.score(), request.feedback());
        notificationService.create(
                submission.getEnrollment().getUser(),
                "Project reviewed: " + submission.getProject().getTitle(),
                "Status: " + newStatus.getLabel() + (request.feedback() != null ? " — " + request.feedback() : ""),
                "REVIEW"
        );

        return Map.of("submissionId", submissionId, "status", newStatus.getLabel());
    }

    private void recalculateMilestoneProgress(Long enrollmentId) {
        long approvedTasks = taskSubmissionRepository.countByEnrollmentIdAndStatus(enrollmentId, TaskStatus.APPROVED);
        List<MilestoneProgress> progresses = milestoneProgressRepository
                .findByEnrollmentIdOrderByMilestoneSequenceOrderAsc(enrollmentId);
        if (progresses.isEmpty()) {
            return;
        }
        MilestoneProgress first = progresses.get(0);
        int req = Math.max(1, first.getMilestone().getRequiredTasks());
        int completed = (int) Math.min(approvedTasks, req);
        first.setCompletedTasks(completed);
        first.setProgressPercent((int) Math.round((completed * 100.0) / req));
        if (completed >= req && first.getStatus() == MilestoneStatus.IN_PROGRESS) {
            first.setReviewMessage("All required tasks approved. Ready to submit for milestone review.");
        }
        milestoneProgressRepository.save(first);
    }

    private void unlockNextMilestone(MilestoneProgress completed) {
        int nextOrder = completed.getMilestone().getSequenceOrder() + 1;
        List<MilestoneProgress> all = milestoneProgressRepository
                .findByEnrollmentIdOrderByMilestoneSequenceOrderAsc(completed.getEnrollment().getId());
        for (MilestoneProgress mp : all) {
            if (mp.getMilestone().getSequenceOrder() == nextOrder && mp.getStatus() == MilestoneStatus.LOCKED) {
                mp.setStatus(MilestoneStatus.IN_PROGRESS);
                mp.setReviewMessage("Unlocked! Complete the required tasks for this milestone.");
                milestoneProgressRepository.save(mp);
            }
        }
    }

    private void saveRecord(String type, Long targetId, User reviewer, String decision, Integer score, String feedback) {
        ReviewRecord record = new ReviewRecord();
        record.setTargetType(type);
        record.setTargetSubmissionId(targetId);
        record.setReviewer(reviewer);
        record.setDecision(decision);
        record.setScore(score);
        record.setFeedback(feedback);
        reviewRecordRepository.save(record);
    }
}
