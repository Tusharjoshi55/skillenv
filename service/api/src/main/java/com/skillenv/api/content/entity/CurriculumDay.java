package com.skillenv.api.content.entity;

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
import com.skillenv.api.common.util.ResourceLink;
import com.skillenv.api.common.util.ResourceListConverter;
import com.skillenv.api.common.util.StringListConverter;

@Entity
@Table(name = "curriculum_days")
public class CurriculumDay {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "internship_id", nullable = false)
    private Internship internship;

    @Column(name = "day_number", nullable = false)
    private Integer dayNumber;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "duration_label", nullable = false, length = 60)
    private String duration;

    @Convert(converter = StringListConverter.class)
    @Column(name = "topics", nullable = false, columnDefinition = "TEXT")
    private List<String> topics = new ArrayList<>();

    @Convert(converter = StringListConverter.class)
    @Column(name = "notes", nullable = false, columnDefinition = "TEXT")
    private List<String> notes = new ArrayList<>();

    @Column(name = "practical_task", nullable = false, columnDefinition = "TEXT")
    private String practicalTask;

    @Convert(converter = ResourceListConverter.class)
    @Column(name = "resources", nullable = false, columnDefinition = "TEXT")
    private List<ResourceLink> resources = new ArrayList<>();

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

    public Integer getDayNumber() {
        return dayNumber;
    }

    public void setDayNumber(Integer dayNumber) {
        this.dayNumber = dayNumber;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public List<String> getTopics() {
        return topics;
    }

    public void setTopics(List<String> topics) {
        this.topics = topics != null ? new ArrayList<>(topics) : new ArrayList<>();
    }

    public List<String> getNotes() {
        return notes;
    }

    public void setNotes(List<String> notes) {
        this.notes = notes != null ? new ArrayList<>(notes) : new ArrayList<>();
    }

    public String getPracticalTask() {
        return practicalTask;
    }

    public void setPracticalTask(String practicalTask) {
        this.practicalTask = practicalTask;
    }

    public List<ResourceLink> getResources() {
        return resources;
    }

    public void setResources(List<ResourceLink> resources) {
        this.resources = resources != null ? new ArrayList<>(resources) : new ArrayList<>();
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
