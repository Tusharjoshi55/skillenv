package com.skillenv.api.content.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.content.entity.VideoCourse;

public interface VideoCourseRepository extends JpaRepository<VideoCourse, Long> {
    List<VideoCourse> findByInternshipIdAndPublishedTrueOrderByModuleOrderAscIdAsc(Long internshipId);
    List<VideoCourse> findByInternshipIdOrderByModuleOrderAscIdAsc(Long internshipId);
}
