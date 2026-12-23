package com.skillenv.api.internship.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.internship.entity.InternshipTask;

public interface InternshipTaskRepository extends JpaRepository<InternshipTask, Long> {
    List<InternshipTask> findByInternshipIdOrderByDayNumberAscIdAsc(Long internshipId);
    long countByInternshipId(Long internshipId);
}
