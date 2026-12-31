package com.skillenv.api.projects.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import com.skillenv.api.internship.entity.Enrollment;

@Entity
@Table(name = "project_submissions")
public class ProjectSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "enrollment_id", nullable = false)
    private Enrollment enrollment;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 40)
    private ProjectStatus status = ProjectStatus.NOT_STARTED;

    @Column(name = "github_url", length = 500)
    private String githubUrl;

    @Column(name = "documentation_url", length = 500)
    private String documentationUrl;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "review_feedback", columnDefinition = "TEXT")
    private String reviewFeedback;

    @Column(name = "ai_evaluation_status", nullable = false, length = 40)
    private String aiEvaluationStatus = "NOT_AVAILABLE";

    @Column(name = "ai_evaluation_summary", columnDefinition = "TEXT")
    private String aiEvaluationSummary;

    @Column(name = "github_analysis_status", nullable = false, length = 40)
    private String githubAnalysisStatus = "NOT_RUN";

    @Column(name = "github_analysis_score")
    private Integer githubAnalysisScore;

    @Column(name = "github_analysis_summary", columnDefinition = "TEXT")
    private String githubAnalysisSummary;

    @Column(name = "github_analyzed_at")
    private LocalDateTime githubAnalyzedAt;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Enrollment getEnrollment() {
        return enrollment;
    }

    public void setEnrollment(Enrollment enrollment) {
        this.enrollment = enrollment;
    }

    public Project getProject() {
        return project;
    }

    public void setProject(Project project) {
        this.project = project;
    }

    public ProjectStatus getStatus() {
        return status;
    }

    public void setStatus(ProjectStatus status) {
        this.status = status;
    }

    public String getGithubUrl() {
        return githubUrl;
    }

    public void setGithubUrl(String githubUrl) {
        this.githubUrl = githubUrl;
    }

    public String getDocumentationUrl() {
        return documentationUrl;
    }

    public void setDocumentationUrl(String documentationUrl) {
        this.documentationUrl = documentationUrl;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getReviewFeedback() {
        return reviewFeedback;
    }

    public void setReviewFeedback(String reviewFeedback) {
        this.reviewFeedback = reviewFeedback;
    }

    public String getAiEvaluationStatus() {
        return aiEvaluationStatus;
    }

    public void setAiEvaluationStatus(String aiEvaluationStatus) {
        this.aiEvaluationStatus = aiEvaluationStatus;
    }

    public String getAiEvaluationSummary() {
        return aiEvaluationSummary;
    }

    public void setAiEvaluationSummary(String aiEvaluationSummary) {
        this.aiEvaluationSummary = aiEvaluationSummary;
    }

    public String getGithubAnalysisStatus() {
        return githubAnalysisStatus;
    }

    public void setGithubAnalysisStatus(String githubAnalysisStatus) {
        this.githubAnalysisStatus = githubAnalysisStatus;
    }

    public Integer getGithubAnalysisScore() {
        return githubAnalysisScore;
    }

    public void setGithubAnalysisScore(Integer githubAnalysisScore) {
        this.githubAnalysisScore = githubAnalysisScore;
    }

    public String getGithubAnalysisSummary() {
        return githubAnalysisSummary;
    }

    public void setGithubAnalysisSummary(String githubAnalysisSummary) {
        this.githubAnalysisSummary = githubAnalysisSummary;
    }

    public LocalDateTime getGithubAnalyzedAt() {
        return githubAnalyzedAt;
    }

    public void setGithubAnalyzedAt(LocalDateTime githubAnalyzedAt) {
        this.githubAnalyzedAt = githubAnalyzedAt;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public void setReviewedAt(LocalDateTime reviewedAt) {
        this.reviewedAt = reviewedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
