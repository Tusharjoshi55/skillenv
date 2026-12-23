package com.skillenv.api.projects.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.projects.entity.Project;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByInternshipIdOrderByIdAsc(Long internshipId);
    long countByInternshipId(Long internshipId);
}
