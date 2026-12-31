package com.skillenv.api.content.dto;

import com.skillenv.api.content.entity.VideoCourse;

public record VideoCourseResponse(
        Long id,
        Long internshipId,
        String internshipTitle,
        Integer moduleOrder,
        String title,
        String description,
        String videoUrl,
        String thumbnailUrl,
        String duration,
        boolean published
) {
    public static VideoCourseResponse from(VideoCourse v) {
        return new VideoCourseResponse(
                v.getId(),
                v.getInternship().getId(),
                v.getInternship().getTitle(),
                v.getModuleOrder(),
                v.getTitle(),
                v.getDescription(),
                v.getVideoUrl(),
                v.getThumbnailUrl(),
                v.getDuration(),
                v.isPublished()
        );
    }
}
