package com.skillenv.api.internship.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.identity.entity.User;
import com.skillenv.api.internship.dto.DashboardResponse;
import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.internship.entity.EnrollmentStatus;
import com.skillenv.api.internship.entity.InternshipTask;
import com.skillenv.api.internship.entity.TaskStatus;
import com.skillenv.api.internship.entity.TaskSubmission;
import com.skillenv.api.internship.repository.EnrollmentRepository;
import com.skillenv.api.internship.repository.InternshipTaskRepository;
import com.skillenv.api.internship.repository.TaskSubmissionRepository;
import com.skillenv.api.projects.entity.MilestoneProgress;
import com.skillenv.api.projects.entity.MilestoneStatus;
import com.skillenv.api.projects.repository.MilestoneProgressRepository;

@Service
public class DashboardService {

    private final EnrollmentRepository enrollmentRepository;
    private final InternshipTaskRepository taskRepository;
    private final TaskSubmissionRepository taskSubmissionRepository;
    private final MilestoneProgressRepository milestoneProgressRepository;

    public DashboardService(
            EnrollmentRepository enrollmentRepository,
            InternshipTaskRepository taskRepository,
            TaskSubmissionRepository taskSubmissionRepository,
            MilestoneProgressRepository milestoneProgressRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.taskRepository = taskRepository;
        this.taskSubmissionRepository = taskSubmissionRepository;
        this.milestoneProgressRepository = milestoneProgressRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(User user) {
        Enrollment enrollment = enrollmentRepository
                .findFirstByUserIdAndStatusOrderByCreatedAtDesc(user.getId(), EnrollmentStatus.ACTIVE)
                .orElse(null);

        if (enrollment == null) {
            List<DashboardResponse.StatCard> emptyStats = List.of(
                    new DashboardResponse.StatCard("Overall Progress", "0%", "Enroll in an internship to begin"),
                    new DashboardResponse.StatCard("Tasks Completed", "0/0", "Practical assignments"),
                    new DashboardResponse.StatCard("Study Streak", "0 Days", "Keep learning daily"),
                    new DashboardResponse.StatCard("Milestones", "0/0", "Milestones completed")
            );
            return new DashboardResponse(user.getFullName(), LocalDate.now(), false, emptyStats, null, List.of(), List.of());
        }

        List<InternshipTask> tasks = taskRepository
                .findByInternshipIdOrderByDayNumberAscIdAsc(enrollment.getInternship().getId());
        Map<Long, TaskSubmission> submissionMap = taskSubmissionRepository.findByEnrollmentId(enrollment.getId())
                .stream()
                .collect(Collectors.toMap(s -> s.getTask().getId(), s -> s));

        int totalTasks = tasks.size();
        int completedTasks = (int) tasks.stream()
                .filter(t -> {
                    TaskSubmission s = submissionMap.get(t.getId());
                    return s != null && s.getStatus() == TaskStatus.APPROVED;
                })
                .count();

        List<MilestoneProgress> milestoneProgresses = milestoneProgressRepository
                .findByEnrollmentIdOrderByMilestoneSequenceOrderAsc(enrollment.getId());
        int totalMilestones = milestoneProgresses.size();
        int completedMilestones = (int) milestoneProgresses.stream()
                .filter(mp -> mp.getStatus() == MilestoneStatus.COMPLETED)
                .count();

        int overallProgress = totalMilestones > 0
                ? (int) Math.round(milestoneProgresses.stream().mapToInt(MilestoneProgress::getProgressPercent).average().orElse(0))
                : (totalTasks > 0 ? (int) Math.round((completedTasks * 100.0) / totalTasks) : 0);

        List<DashboardResponse.StatCard> stats = List.of(
                new DashboardResponse.StatCard("Overall Progress", overallProgress + "%", "Internship completion"),
                new DashboardResponse.StatCard("Tasks Completed", completedTasks + "/" + totalTasks, "Practical assignments"),
                new DashboardResponse.StatCard("Study Streak", enrollment.getStudyStreakDays() + " Days", "Keep learning daily"),
                new DashboardResponse.StatCard("Milestones", completedMilestones + "/" + totalMilestones, "Milestones completed")
        );

        DashboardResponse.CurrentInternshipSummary current = new DashboardResponse.CurrentInternshipSummary(
                enrollment.getId(),
                enrollment.getInternship().getId(),
                enrollment.getInternship().getTitle(),
                enrollment.getInternship().getDifficulty(),
                enrollment.getInternship().getDuration(),
                enrollment.getInternship().getSkills(),
                enrollment.getStatus().name(),
                overallProgress,
                enrollment.getCurrentDay(),
                enrollment.getInternship().getDurationDays(),
                completedMilestones,
                totalMilestones
        );

        List<DashboardResponse.RecentTaskItem> recentTasks = tasks.stream()
                .limit(3)
                .map(task -> {
                    TaskSubmission s = submissionMap.get(task.getId());
                    String statusLabel = s != null ? s.getStatus().getLabel() : TaskStatus.PENDING.getLabel();
                    String dayLabel = String.format("Day %02d", task.getDayNumber());
                    return new DashboardResponse.RecentTaskItem(task.getId(), task.getTitle(), task.getCategory(), statusLabel, dayLabel);
                })
                .toList();

        List<DashboardResponse.MilestoneSummaryItem> milestoneItems = milestoneProgresses.stream()
                .map(mp -> new DashboardResponse.MilestoneSummaryItem(
                        mp.getMilestone().getId(),
                        mp.getMilestone().getTitle(),
                        mp.getStatus().getLabel()
                ))
                .toList();

        return new DashboardResponse(
                user.getFullName(),
                LocalDate.now(),
                true,
                stats,
                current,
                recentTasks,
                milestoneItems
        );
    }
}
