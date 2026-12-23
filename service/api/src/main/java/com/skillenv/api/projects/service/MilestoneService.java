package com.skillenv.api.projects.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.common.exception.BadRequestException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.internship.service.EnrollmentService;
import com.skillenv.api.notification.service.NotificationService;
import com.skillenv.api.projects.dto.MilestoneResponse;
import com.skillenv.api.projects.dto.MilestoneWorkspaceResponse;
import com.skillenv.api.projects.entity.Milestone;
import com.skillenv.api.projects.entity.MilestoneProgress;
import com.skillenv.api.projects.entity.MilestoneStatus;
import com.skillenv.api.projects.repository.MilestoneProgressRepository;
import com.skillenv.api.projects.repository.MilestoneRepository;

@Service
public class MilestoneService {

    private final MilestoneRepository milestoneRepository;
    private final MilestoneProgressRepository progressRepository;
    private final EnrollmentService enrollmentService;
    private final NotificationService notificationService;

    public MilestoneService(
            MilestoneRepository milestoneRepository,
            MilestoneProgressRepository progressRepository,
            EnrollmentService enrollmentService,
            NotificationService notificationService) {
        this.milestoneRepository = milestoneRepository;
        this.progressRepository = progressRepository;
        this.enrollmentService = enrollmentService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public MilestoneWorkspaceResponse getWorkspace(User user, Long internshipId) {
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), internshipId);
        List<Milestone> milestones = milestoneRepository
                .findByInternshipIdOrderBySequenceOrderAsc(enrollment.getInternship().getId());
        Map<Long, MilestoneProgress> progressMap = progressRepository
                .findByEnrollmentIdOrderByMilestoneSequenceOrderAsc(enrollment.getId())
                .stream()
                .collect(Collectors.toMap(mp -> mp.getMilestone().getId(), mp -> mp));

        List<MilestoneResponse> responses = milestones.stream()
                .map(m -> toResponse(m, progressMap.get(m.getId())))
                .toList();

        int completedCount = (int) responses.stream()
                .filter(m -> m.status().equals(MilestoneStatus.COMPLETED.getLabel()))
                .count();
        int overallProgress = responses.isEmpty() ? 0
                : (int) Math.round(responses.stream().mapToInt(MilestoneResponse::progress).average().orElse(0));
        int completedRequirements = responses.stream().mapToInt(MilestoneResponse::completedTasks).sum();

        return new MilestoneWorkspaceResponse(
                enrollment.getInternship().getTitle(),
                overallProgress,
                completedCount,
                responses.size(),
                completedRequirements,
                !responses.isEmpty() && completedCount == responses.size(),
                responses
        );
    }

    @Transactional(readOnly = true)
    public MilestoneResponse getMilestone(User user, Long milestoneId) {
        Milestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found with id: " + milestoneId));
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), milestone.getInternship().getId());
        MilestoneProgress progress = progressRepository
                .findByEnrollmentIdAndMilestoneId(enrollment.getId(), milestoneId)
                .orElse(null);
        return toResponse(milestone, progress);
    }

    @Transactional
    public MilestoneResponse submitMilestone(User user, Long milestoneId) {
        Milestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found with id: " + milestoneId));
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), milestone.getInternship().getId());

        MilestoneProgress progress = progressRepository
                .findByEnrollmentIdAndMilestoneId(enrollment.getId(), milestoneId)
                .orElseGet(() -> {
                    MilestoneProgress mp = new MilestoneProgress();
                    mp.setEnrollment(enrollment);
                    mp.setMilestone(milestone);
                    mp.setStatus(MilestoneStatus.IN_PROGRESS);
                    return mp;
                });

        if (progress.getStatus() == MilestoneStatus.LOCKED) {
            throw new BadRequestException("Complete the previous milestone before submitting this milestone.");
        }
        if (progress.getStatus() == MilestoneStatus.COMPLETED) {
            throw new BadRequestException("This milestone has already been approved.");
        }

        progress.setStatus(MilestoneStatus.UNDER_REVIEW);
        progress.setSubmissionStatus("Pending Review");
        progress.setReviewMessage("Your milestone submission is currently under review.");
        progress.setSubmittedAt(LocalDateTime.now());
        MilestoneProgress saved = progressRepository.save(progress);

        enrollmentService.recordActivity(enrollment);
        notificationService.create(
                user,
                "Milestone submitted: " + milestone.getTitle(),
                "Your milestone has been sent for mentor review.",
                "SUBMISSION"
        );

        return toResponse(milestone, saved);
    }

    private MilestoneResponse toResponse(Milestone m, MilestoneProgress mp) {
        MilestoneStatus status = mp != null ? mp.getStatus() : MilestoneStatus.LOCKED;
        return new MilestoneResponse(
                m.getId(),
                m.getSequenceOrder(),
                m.getTitle(),
                m.getDescription(),
                m.getDuration(),
                status.getLabel(),
                mp != null ? mp.getProgressPercent() : 0,
                m.getRequiredTasks(),
                mp != null ? mp.getCompletedTasks() : 0,
                m.getDependencies(),
                m.getRequirements(),
                mp != null ? mp.getSubmissionStatus() : "Not Submitted",
                mp != null && mp.getReviewMessage() != null
                        ? mp.getReviewMessage()
                        : "Complete the remaining requirements before submission.",
                mp != null ? mp.getId() : null,
                mp != null ? mp.getSubmittedAt() : null,
                mp != null ? mp.getReviewedAt() : null
        );
    }
}
