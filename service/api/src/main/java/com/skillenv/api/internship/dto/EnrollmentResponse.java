package com.skillenv.api.internship.dto;

import java.time.LocalDate;
import java.util.List;

import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.internship.entity.EnrollmentStatus;

public record EnrollmentResponse(
        Long id,
        Long internshipId,
        String internshipTitle,
        String category,
        String difficulty,
        String duration,
        Integer durationDays,
        List<String> skills,
        EnrollmentStatus status,
        LocalDate startDate,
        LocalDate endDate,
        Integer currentDay,
        Integer studyStreakDays,
        LocalDate lastActivityDate
) {
    public static EnrollmentResponse from(Enrollment e) {
        return new EnrollmentResponse(
                e.getId(),
                e.getInternship().getId(),
                e.getInternship().getTitle(),
                e.getInternship().getCategory(),
                e.getInternship().getDifficulty(),
                e.getInternship().getDuration(),
                e.getInternship().getDurationDays(),
                e.getInternship().getSkills(),
                e.getStatus(),
                e.getStartDate(),
                e.getEndDate(),
                e.getCurrentDay(),
                e.getStudyStreakDays(),
                e.getLastActivityDate()
        );
    }
}
