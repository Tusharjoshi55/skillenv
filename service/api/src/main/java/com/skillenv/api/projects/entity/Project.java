package com.skillenv.api.projects.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import com.skillenv.api.catalog.entity.Internship;
import com.skillenv.api.common.util.StringListConverter;

@Entity
@Table(name = "projects")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "internship_id", nullable = false)
    private Internship internship;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "domain", nullable = false, length = 120)
    private String domain;

    @Column(name = "difficulty", nullable = false, length = 40)
    private String difficulty;

    @Column(name = "duration_label", nullable = false, length = 60)
    private String duration;

    @Convert(converter = StringListConverter.class)
    @Column(name = "technologies", nullable = false, columnDefinition = "TEXT")
    private List<String> technologies = new ArrayList<>();

    @Convert(converter = StringListConverter.class)
    @Column(name = "requirements", nullable = false, columnDefinition = "TEXT")
    private List<String> requirements = new ArrayList<>();

    @Convert(converter = StringListConverter.class)
    @Column(name = "deliverables", nullable = false, columnDefinition = "TEXT")
    private List<String> deliverables = new ArrayList<>();

    @Column(name = "is_final_project", nullable = false)
    private boolean finalProject = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Internship getInternship() {
        return internship;
    }

    public void setInternship(Internship internship) {
        this.internship = internship;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getDomain() {
        return domain;
    }

    public void setDomain(String domain) {
        this.domain = domain;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public List<String> getTechnologies() {
        return technologies;
    }

    public void setTechnologies(List<String> technologies) {
        this.technologies = technologies != null ? new ArrayList<>(technologies) : new ArrayList<>();
    }

    public List<String> getRequirements() {
        return requirements;
    }

    public void setRequirements(List<String> requirements) {
        this.requirements = requirements != null ? new ArrayList<>(requirements) : new ArrayList<>();
    }

    public List<String> getDeliverables() {
        return deliverables;
    }

    public void setDeliverables(List<String> deliverables) {
        this.deliverables = deliverables != null ? new ArrayList<>(deliverables) : new ArrayList<>();
    }

    public boolean isFinalProject() {
        return finalProject;
    }

    public void setFinalProject(boolean finalProject) {
        this.finalProject = finalProject;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
