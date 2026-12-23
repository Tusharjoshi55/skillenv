package com.skillenv.api.content.dto;

import java.util.List;

import com.skillenv.api.common.util.ResourceLink;
import com.skillenv.api.content.entity.CurriculumDay;

public record CurriculumDayResponse(
        Long id,
        Long internshipId,
        Integer day,
        String title,
        String duration,
        List<String> topics,
        List<String> notes,
        String practicalTask,
        List<ResourceLink> resources
) {
    public static CurriculumDayResponse from(CurriculumDay d) {
        return new CurriculumDayResponse(
                d.getId(),
                d.getInternship().getId(),
                d.getDayNumber(),
                d.getTitle(),
                d.getDuration(),
                d.getTopics(),
                d.getNotes(),
                d.getPracticalTask(),
                d.getResources()
        );
    }
}
