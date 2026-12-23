package com.skillenv.api.content.dto;

import java.util.List;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import com.skillenv.api.common.util.ResourceLink;

public record CreateCurriculumDayRequest(
        @NotNull @Min(1) Integer day,
        @NotBlank String title,
        @NotBlank String duration,
        List<String> topics,
        List<String> notes,
        @NotBlank String practicalTask,
        List<ResourceLink> resources
) {
}
