package com.skillenv.api.content.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.content.entity.CurriculumDay;

public interface CurriculumDayRepository extends JpaRepository<CurriculumDay, Long> {
    List<CurriculumDay> findByInternshipIdOrderByDayNumberAsc(Long internshipId);
    Optional<CurriculumDay> findByInternshipIdAndDayNumber(Long internshipId, Integer dayNumber);
    long countByInternshipId(Long internshipId);
}
