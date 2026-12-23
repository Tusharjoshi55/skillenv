package com.skillenv.api.review.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.skillenv.api.review.entity.ReviewRecord;

public interface ReviewRecordRepository extends JpaRepository<ReviewRecord, Long> {
    List<ReviewRecord> findByTargetTypeAndTargetSubmissionIdOrderByReviewedAtDesc(
            String targetType, Long targetSubmissionId);
}
