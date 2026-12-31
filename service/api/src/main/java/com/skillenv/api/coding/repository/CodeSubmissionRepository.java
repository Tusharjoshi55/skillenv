package com.skillenv.api.coding.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.coding.entity.CodeSubmission;

public interface CodeSubmissionRepository extends JpaRepository<CodeSubmission, Long> {
    List<CodeSubmission> findByUserIdOrderByCreatedAtDesc(Long userId);
    long countByUserId(Long userId);
    long countByUserIdAndPushStatus(Long userId, String pushStatus);
}
