package com.skillenv.api.catalog.dto;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateInternshipRequest(
        @NotBlank @Size(max = 120) String slug,
        @NotBlank @Size(max = 150) String title,
        @NotBlank @Size(max = 100) String category,
        @NotBlank String description,
        @NotBlank @Size(max = 40) String difficulty,
        @NotBlank @Size(max = 50) String duration,
        @NotNull @Min(1) Integer durationDays,
        List<String> skills,
        @NotBlank @Size(max = 150) String price,
        @Size(max = 60) String icon,
        @DecimalMin("0.00") BigDecimal certificationFee,
        Boolean published
) {
}
