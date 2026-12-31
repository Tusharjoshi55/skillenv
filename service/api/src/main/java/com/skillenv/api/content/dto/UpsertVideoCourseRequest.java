package com.skillenv.api.content.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpsertVideoCourseRequest(
        @NotNull Long internshipId,
        @Min(1) Integer moduleOrder,
        @NotBlank @Size(max = 200) String title,
        String description,
        @NotBlank @Size(max = 600) String videoUrl,
        @Size(max = 600) String thumbnailUrl,
        @Size(max = 40) String duration,
        Boolean published
) {
}
