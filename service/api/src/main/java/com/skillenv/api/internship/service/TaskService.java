package com.skillenv.api.internship.service;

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
import com.skillenv.api.internship.dto.SubmitTaskRequest;
import com.skillenv.api.internship.dto.TaskResponse;
import com.skillenv.api.internship.dto.TaskWorkspaceResponse;
import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.internship.entity.InternshipTask;
import com.skillenv.api.internship.entity.TaskStatus;
import com.skillenv.api.internship.entity.TaskSubmission;
import com.skillenv.api.internship.repository.InternshipTaskRepository;
import com.skillenv.api.internship.repository.TaskSubmissionRepository;
import com.skillenv.api.notification.service.NotificationService;

@Service
public class TaskService {

    private final InternshipTaskRepository taskRepository;
    private final TaskSubmissionRepository submissionRepository;
    private final EnrollmentService enrollmentService;
    private final NotificationService notificationService;

    public TaskService(
            InternshipTaskRepository taskRepository,
            TaskSubmissionRepository submissionRepository,
            EnrollmentService enrollmentService,
            NotificationService notificationService) {
        this.taskRepository = taskRepository;
        this.submissionRepository = submissionRepository;
        this.enrollmentService = enrollmentService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public TaskWorkspaceResponse getWorkspace(User user, Long internshipId, String statusFilter, String search) {
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), internshipId);
        List<InternshipTask> allTasks = taskRepository
                .findByInternshipIdOrderByDayNumberAscIdAsc(enrollment.getInternship().getId());
        Map<Long, TaskSubmission> submissionMap = submissionRepository.findByEnrollmentId(enrollment.getId())
                .stream()
                .collect(Collectors.toMap(s -> s.getTask().getId(), s -> s));

        List<TaskResponse> mappedAll = allTasks.stream()
                .map(task -> toResponse(task, submissionMap.get(task.getId())))
                .toList();

        TaskWorkspaceResponse.TaskSummary summary = new TaskWorkspaceResponse.TaskSummary(
                mappedAll.size(),
                mappedAll.stream().filter(t -> t.status().equals(TaskStatus.PENDING.getLabel())).count(),
                mappedAll.stream().filter(t -> t.status().equals(TaskStatus.IN_PROGRESS.getLabel())).count(),
                mappedAll.stream().filter(t -> t.status().equals(TaskStatus.SUBMITTED.getLabel())).count(),
                mappedAll.stream().filter(t -> t.status().equals(TaskStatus.APPROVED.getLabel())).count(),
                mappedAll.stream().filter(t -> t.status().equals(TaskStatus.REJECTED.getLabel())).count()
        );

        TaskStatus parsedFilter = (statusFilter != null && !statusFilter.isBlank() && !statusFilter.equalsIgnoreCase("All"))
                ? TaskStatus.fromLabelOrName(statusFilter.trim())
                : null;

        List<TaskResponse> filtered = mappedAll.stream()
                .filter(t -> parsedFilter == null || t.status().equals(parsedFilter.getLabel()))
                .filter(t -> search == null || search.isBlank()
                        || t.title().toLowerCase().contains(search.trim().toLowerCase()))
                .toList();

        return new TaskWorkspaceResponse(summary, filtered);
    }

    @Transactional(readOnly = true)
    public TaskResponse getTask(User user, Long taskId) {
        InternshipTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), task.getInternship().getId());
        TaskSubmission submission = submissionRepository.findByEnrollmentIdAndTaskId(enrollment.getId(), task.getId())
                .orElse(null);
        return toResponse(task, submission);
    }

    @Transactional
    public TaskResponse startTask(User user, Long taskId) {
        InternshipTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), task.getInternship().getId());
        TaskSubmission submission = getOrCreateSubmission(enrollment, task);

        if (submission.getStatus() == TaskStatus.APPROVED || submission.getStatus() == TaskStatus.SUBMITTED) {
            throw new BadRequestException("Task cannot be restarted while in status: " + submission.getStatus().getLabel());
        }

        submission.setStatus(TaskStatus.IN_PROGRESS);
        enrollmentService.recordActivity(enrollment);
        return toResponse(task, submissionRepository.save(submission));
    }

    @Transactional
    public TaskResponse submitTask(User user, Long taskId, SubmitTaskRequest request) {
        if (!UrlValidators.isValidGithubRepoUrl(request.githubUrl())) {
            throw new BadRequestException("Enter a valid GitHub repository URL.");
        }

        InternshipTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), task.getInternship().getId());
        TaskSubmission submission = getOrCreateSubmission(enrollment, task);

        if (submission.getStatus() == TaskStatus.APPROVED) {
            throw new BadRequestException("This task has already been approved.");
        }

        submission.setGithubUrl(request.githubUrl().trim());
        submission.setNotes(request.notes() != null ? request.notes().trim() : null);
        submission.setStatus(TaskStatus.SUBMITTED);
        submission.setSubmittedAt(LocalDateTime.now());
        TaskSubmission saved = submissionRepository.save(submission);

        enrollmentService.recordActivity(enrollment);
        notificationService.create(
                user,
                "Task submitted: " + task.getTitle(),
                "Your GitHub repository has been submitted and is awaiting review.",
                "SUBMISSION"
        );

        return toResponse(task, saved);
    }

    private TaskSubmission getOrCreateSubmission(Enrollment enrollment, InternshipTask task) {
        return submissionRepository.findByEnrollmentIdAndTaskId(enrollment.getId(), task.getId())
                .orElseGet(() -> {
                    TaskSubmission s = new TaskSubmission();
                    s.setEnrollment(enrollment);
                    s.setTask(task);
                    s.setStatus(TaskStatus.PENDING);
                    return s;
                });
    }

    private TaskResponse toResponse(InternshipTask task, TaskSubmission submission) {
        TaskStatus status = submission != null ? submission.getStatus() : TaskStatus.PENDING;
        return new TaskResponse(
                task.getId(),
                task.getInternship().getId(),
                task.getDayNumber(),
                task.getTitle(),
                task.getCategory(),
                task.getDifficulty(),
                task.getDuration(),
                status.getLabel(),
                task.getDescription(),
                task.getRequirements(),
                task.getSubmissionType(),
                submission != null ? submission.getId() : null,
                submission != null ? submission.getGithubUrl() : null,
                submission != null ? submission.getNotes() : null,
                submission != null ? submission.getReviewFeedback() : null,
                submission != null ? submission.getSubmittedAt() : null,
                submission != null ? submission.getReviewedAt() : null
        );
    }
}
