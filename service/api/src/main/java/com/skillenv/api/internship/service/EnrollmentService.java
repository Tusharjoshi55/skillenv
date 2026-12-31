package com.skillenv.api.internship.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.catalog.entity.Internship;
import com.skillenv.api.catalog.service.InternshipCatalogService;
import com.skillenv.api.common.exception.ConflictException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.content.entity.CurriculumDay;
import com.skillenv.api.content.repository.CurriculumDayRepository;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.internship.dto.EnrollmentResponse;
import com.skillenv.api.internship.entity.DayProgress;
import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.internship.entity.EnrollmentStatus;
import com.skillenv.api.internship.entity.InternshipTask;
import com.skillenv.api.internship.entity.TaskStatus;
import com.skillenv.api.internship.entity.TaskSubmission;
import com.skillenv.api.internship.repository.DayProgressRepository;
import com.skillenv.api.internship.repository.EnrollmentRepository;
import com.skillenv.api.internship.repository.InternshipTaskRepository;
import com.skillenv.api.internship.repository.TaskSubmissionRepository;
import com.skillenv.api.notification.service.NotificationService;
import com.skillenv.api.projects.entity.Milestone;
import com.skillenv.api.projects.entity.MilestoneProgress;
import com.skillenv.api.projects.entity.MilestoneStatus;
import com.skillenv.api.projects.entity.Project;
import com.skillenv.api.projects.entity.ProjectStatus;
import com.skillenv.api.projects.entity.ProjectSubmission;
import com.skillenv.api.projects.repository.MilestoneProgressRepository;
import com.skillenv.api.projects.repository.MilestoneRepository;
import com.skillenv.api.projects.repository.ProjectRepository;
import com.skillenv.api.projects.repository.ProjectSubmissionRepository;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final InternshipCatalogService catalogService;
    private final CurriculumDayRepository curriculumDayRepository;
    private final DayProgressRepository dayProgressRepository;
    private final InternshipTaskRepository taskRepository;
    private final TaskSubmissionRepository taskSubmissionRepository;
    private final MilestoneRepository milestoneRepository;
    private final MilestoneProgressRepository milestoneProgressRepository;
    private final ProjectRepository projectRepository;
    private final ProjectSubmissionRepository projectSubmissionRepository;
    private final NotificationService notificationService;

    public EnrollmentService(
            EnrollmentRepository enrollmentRepository,
            InternshipCatalogService catalogService,
            CurriculumDayRepository curriculumDayRepository,
            DayProgressRepository dayProgressRepository,
            InternshipTaskRepository taskRepository,
            TaskSubmissionRepository taskSubmissionRepository,
            MilestoneRepository milestoneRepository,
            MilestoneProgressRepository milestoneProgressRepository,
            ProjectRepository projectRepository,
            ProjectSubmissionRepository projectSubmissionRepository,
            NotificationService notificationService) {
        this.enrollmentRepository = enrollmentRepository;
        this.catalogService = catalogService;
        this.curriculumDayRepository = curriculumDayRepository;
        this.dayProgressRepository = dayProgressRepository;
        this.taskRepository = taskRepository;
        this.taskSubmissionRepository = taskSubmissionRepository;
        this.milestoneRepository = milestoneRepository;
        this.milestoneProgressRepository = milestoneProgressRepository;
        this.projectRepository = projectRepository;
        this.projectSubmissionRepository = projectSubmissionRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public EnrollmentResponse enroll(User user, Long internshipId) {
        return EnrollmentResponse.from(enrollAndGetEntity(user, internshipId));
    }

    @Transactional
    public Enrollment enrollAndGetEntity(User user, Long internshipId) {
        if (enrollmentRepository.findByUserIdAndInternshipId(user.getId(), internshipId).isPresent()) {
            throw new ConflictException("You are already enrolled in this internship.");
        }

        Internship internship = catalogService.getEntityById(internshipId);
        LocalDate start = LocalDate.now();
        LocalDate end = start.plusDays(Math.max(1, internship.getDurationDays()));

        Enrollment enrollment = new Enrollment();
        enrollment.setUser(user);
        enrollment.setInternship(internship);
        enrollment.setStatus(EnrollmentStatus.ACTIVE);
        enrollment.setStartDate(start);
        enrollment.setEndDate(end);
        enrollment.setCurrentDay(1);
        enrollment.setStudyStreakDays(1);
        enrollment.setLastActivityDate(start);

        Enrollment saved = enrollmentRepository.save(enrollment);

        // Initialize tasks
        for (InternshipTask task : taskRepository.findByInternshipIdOrderByDayNumberAscIdAsc(internshipId)) {
            TaskSubmission submission = new TaskSubmission();
            submission.setEnrollment(saved);
            submission.setTask(task);
            submission.setStatus(TaskStatus.PENDING);
            taskSubmissionRepository.save(submission);
        }

        // Initialize milestones (first milestone unlocked as In Progress, rest Locked)
        List<Milestone> milestones = milestoneRepository.findByInternshipIdOrderBySequenceOrderAsc(internshipId);
        for (int i = 0; i < milestones.size(); i++) {
            Milestone milestone = milestones.get(i);
            MilestoneProgress progress = new MilestoneProgress();
            progress.setEnrollment(saved);
            progress.setMilestone(milestone);
            if (i == 0) {
                progress.setStatus(MilestoneStatus.IN_PROGRESS);
                progress.setReviewMessage("Complete the required tasks to submit this milestone for review.");
            } else {
                progress.setStatus(MilestoneStatus.LOCKED);
                progress.setReviewMessage("Complete the previous milestone first.");
            }
            milestoneProgressRepository.save(progress);
        }

        // Initialize project submissions
        for (Project project : projectRepository.findByInternshipIdOrderByIdAsc(internshipId)) {
            ProjectSubmission submission = new ProjectSubmission();
            submission.setEnrollment(saved);
            submission.setProject(project);
            submission.setStatus(ProjectStatus.NOT_STARTED);
            submission.setAiEvaluationStatus("NOT_AVAILABLE");
            projectSubmissionRepository.save(submission);
        }

        notificationService.create(
                user,
                "Enrolled in " + internship.getTitle(),
                "Your learning workspace is ready. Start Day 1 and complete your practical tasks.",
                "ENROLLMENT"
        );

        return saved;
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> listForUser(Long userId) {
        return enrollmentRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(EnrollmentResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public Enrollment getActiveEnrollment(Long userId, Long internshipId) {
        if (internshipId != null) {
            return enrollmentRepository.findByUserIdAndInternshipId(userId, internshipId)
                    .orElseThrow(() -> new ResourceNotFoundException("You are not enrolled in internship " + internshipId + "."));
        }
        return enrollmentRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(userId, EnrollmentStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No active internship enrollment found."));
    }

    @Transactional
    public EnrollmentResponse markDayComplete(User user, Long enrollmentId, Integer dayNumber) {
        Enrollment enrollment = enrollmentRepository.findByIdAndUserId(enrollmentId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found."));

        CurriculumDay day = curriculumDayRepository
                .findByInternshipIdAndDayNumber(enrollment.getInternship().getId(), dayNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Curriculum day " + dayNumber + " not found."));

        DayProgress existing = dayProgressRepository
                .findByEnrollmentIdAndCurriculumDayId(enrollment.getId(), day.getId())
                .orElse(null);

        if (existing == null) {
            DayProgress progress = new DayProgress();
            progress.setEnrollment(enrollment);
            progress.setCurriculumDay(day);
            progress.setCompleted(true);
            dayProgressRepository.save(progress);
        } else if (!existing.isCompleted()) {
            existing.setCompleted(true);
            dayProgressRepository.save(existing);
        }

        recordActivity(enrollment);
        int nextDay = Math.min(enrollment.getInternship().getDurationDays(), dayNumber + 1);
        if (nextDay > enrollment.getCurrentDay()) {
            enrollment.setCurrentDay(nextDay);
        }

        return EnrollmentResponse.from(enrollmentRepository.save(enrollment));
    }

    @Transactional(readOnly = true)
    public List<Integer> getCompletedDayNumbers(Long userId, Long enrollmentId) {
        Enrollment enrollment = enrollmentRepository.findByIdAndUserId(enrollmentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found."));
        return dayProgressRepository.findByEnrollmentId(enrollment.getId()).stream()
                .filter(DayProgress::isCompleted)
                .map(dp -> dp.getCurriculumDay().getDayNumber())
                .sorted()
                .toList();
    }

    public void recordActivity(Enrollment enrollment) {
        LocalDate today = LocalDate.now();
        LocalDate last = enrollment.getLastActivityDate();
        if (last == null) {
            enrollment.setStudyStreakDays(1);
        } else if (last.equals(today.minusDays(1))) {
            enrollment.setStudyStreakDays(enrollment.getStudyStreakDays() + 1);
        } else if (last.isBefore(today.minusDays(1))) {
            enrollment.setStudyStreakDays(1);
        }
        enrollment.setLastActivityDate(today);
        enrollmentRepository.save(enrollment);
    }
}
