package com.skillenv.api.internship.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.internship.entity.DayProgress;

public interface DayProgressRepository extends JpaRepository<DayProgress, Long> {
    List<DayProgress> findByEnrollmentId(Long enrollmentId);
    Optional<DayProgress> findByEnrollmentIdAndCurriculumDayId(Long enrollmentId, Long curriculumDayId);
    long countByEnrollmentIdAndCompletedTrue(Long enrollmentId);
}
