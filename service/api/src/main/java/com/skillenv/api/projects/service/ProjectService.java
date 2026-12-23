package com.skillenv.api.projects.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.common.exception.BadRequestException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.common.util.UrlValidators;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.internship.service.EnrollmentService;
import com.skillenv.api.notification.service.NotificationService;
import com.skillenv.api.projects.dto.ProjectResponse;
import com.skillenv.api.projects.dto.ProjectWorkspaceResponse;
import com.skillenv.api.projects.dto.SubmitProjectRequest;
import com.skillenv.api.projects.entity.Project;
import com.skillenv.api.projects.entity.ProjectStatus;
import com.skillenv.api.projects.entity.ProjectSubmission;
import com.skillenv.api.projects.repository.ProjectRepository;
import com.skillenv.api.projects.repository.ProjectSubmissionRepository;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectSubmissionRepository submissionRepository;
    private final EnrollmentService enrollmentService;
    private final NotificationService notificationService;

    public ProjectService(
            ProjectRepository projectRepository,
            ProjectSubmissionRepository submissionRepository,
            EnrollmentService enrollmentService,
            NotificationService notificationService) {
        this.projectRepository = projectRepository;
        this.submissionRepository = submissionRepository;
        this.enrollmentService = enrollmentService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public ProjectWorkspaceResponse getWorkspace(User user, Long internshipId, String statusFilter) {
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), internshipId);
        List<Project> projects = projectRepository.findByInternshipIdOrderByIdAsc(enrollment.getInternship().getId());
        Map<Long, ProjectSubmission> submissionMap = submissionRepository.findByEnrollmentId(enrollment.getId())
                .stream()
                .collect(Collectors.toMap(s -> s.getProject().getId(), s -> s));

        List<ProjectResponse> allResponses = projects.stream()
                .map(p -> toResponse(p, submissionMap.get(p.getId())))
                .toList();

        long inProgress = allResponses.stream()
                .filter(p -> p.status().equals(ProjectStatus.IN_PROGRESS.getLabel()))
                .count();
        long submitted = allResponses.stream()
                .filter(p -> p.status().equals(ProjectStatus.SUBMITTED.getLabel())
                        || p.status().equals(ProjectStatus.UNDER_REVIEW.getLabel())
                        || p.status().equals(ProjectStatus.APPROVED.getLabel()))
                .count();
        long approved = allResponses.stream()
                .filter(p -> p.status().equals(ProjectStatus.APPROVED.getLabel()))
                .count();

        ProjectStatus parsedFilter = (statusFilter != null && !statusFilter.isBlank() && !statusFilter.equalsIgnoreCase("All"))
                ? ProjectStatus.fromLabelOrName(statusFilter.trim())
                : null;

        List<ProjectResponse> filtered = parsedFilter == null
                ? allResponses
                : allResponses.stream().filter(p -> p.status().equals(parsedFilter.getLabel())).toList();

        return new ProjectWorkspaceResponse(
                new ProjectWorkspaceResponse.ProjectSummary(allResponses.size(), inProgress, submitted, approved),
                filtered
        );
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProject(User user, Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), project.getInternship().getId());
        ProjectSubmission submission = submissionRepository
                .findByEnrollmentIdAndProjectId(enrollment.getId(), projectId)
                .orElse(null);
        return toResponse(project, submission);
    }

    @Transactional
    public ProjectResponse startProject(User user, Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), project.getInternship().getId());
        ProjectSubmission submission = getOrCreateSubmission(enrollment, project);

        if (submission.getStatus() == ProjectStatus.APPROVED || submission.getStatus() == ProjectStatus.UNDER_REVIEW) {
            throw new BadRequestException("Cannot restart project in status: " + submission.getStatus().getLabel());
        }

        submission.setStatus(ProjectStatus.IN_PROGRESS);
        enrollmentService.recordActivity(enrollment);
        return toResponse(project, submissionRepository.save(submission));
    }

    @Transactional
    public ProjectResponse submitProject(User user, Long projectId, SubmitProjectRequest request) {
        if (!UrlValidators.isValidGithubRepoUrl(request.githubUrl())) {
            throw new BadRequestException("Enter a valid GitHub repository URL.");
        }
        if (!UrlValidators.isValidHttpUrl(request.documentationUrl())) {
            throw new BadRequestException("Enter a valid documentation URL.");
        }

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found with id: " + projectId));
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), project.getInternship().getId());
        ProjectSubmission submission = getOrCreateSubmission(enrollment, project);

        if (submission.getStatus() == ProjectStatus.APPROVED || submission.getStatus() == ProjectStatus.UNDER_REVIEW) {
            throw new BadRequestException("Project cannot be resubmitted while in status: " + submission.getStatus().getLabel());
        }

        submission.setGithubUrl(request.githubUrl().trim());
        submission.setDocumentationUrl(request.documentationUrl().trim());
        submission.setNotes(request.notes() != null ? request.notes().trim() : null);
        submission.setStatus(ProjectStatus.SUBMITTED);
        submission.setAiEvaluationStatus("PENDING_INTEGRATION");
        submission.setAiEvaluationSummary("AI project evaluation will be connected in a future step.");
        submission.setSubmittedAt(LocalDateTime.now());
        ProjectSubmission saved = submissionRepository.save(submission);

        enrollmentService.recordActivity(enrollment);
        notificationService.create(
                user,
                "Project submitted: " + project.getTitle(),
                "Your repository and documentation have been submitted for evaluation.",
                "SUBMISSION"
        );

        return toResponse(project, saved);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getEvaluation(User user, Long projectId) {
        ProjectResponse project = getProject(user, projectId);
        return Map.of(
                "projectId", project.id(),
                "status", project.aiEvaluationStatus(),
                "summary", project.aiEvaluationSummary() != null
                        ? project.aiEvaluationSummary()
                        : "Evaluation not available yet"
        );
    }

    private ProjectSubmission getOrCreateSubmission(Enrollment enrollment, Project project) {
        return submissionRepository.findByEnrollmentIdAndProjectId(enrollment.getId(), project.getId())
                .orElseGet(() -> {
                    ProjectSubmission ps = new ProjectSubmission();
                    ps.setEnrollment(enrollment);
                    ps.setProject(project);
                    ps.setStatus(ProjectStatus.NOT_STARTED);
                    ps.setAiEvaluationStatus("NOT_AVAILABLE");
                    return ps;
                });
    }

    private ProjectResponse toResponse(Project p, ProjectSubmission s) {
        ProjectStatus status = s != null ? s.getStatus() : ProjectStatus.NOT_STARTED;
        return new ProjectResponse(
                p.getId(),
                p.getInternship().getId(),
                p.getTitle(),
                p.getDescription(),
                p.getDomain(),
                p.getDifficulty(),
                p.getDuration(),
                status.getLabel(),
                p.getTechnologies(),
                p.getRequirements(),
                p.getDeliverables(),
                p.isFinalProject(),
                s != null ? s.getId() : null,
                s != null ? s.getGithubUrl() : null,
                s != null ? s.getDocumentationUrl() : null,
                s != null ? s.getNotes() : null,
                s != null ? s.getReviewFeedback() : null,
                s != null ? s.getAiEvaluationStatus() : "NOT_AVAILABLE",
                s != null ? s.getAiEvaluationSummary() : "Evaluation not available yet",
                s != null ? s.getSubmittedAt() : null,
                s != null ? s.getReviewedAt() : null
        );
    }
}
