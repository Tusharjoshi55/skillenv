package com.skillenv.api.catalog.dto;

import java.math.BigDecimal;
import java.util.List;

import com.skillenv.api.catalog.entity.Internship;

public record InternshipResponse(
        Long id,
        String slug,
        String title,
        String category,
        String description,
        String difficulty,
        String duration,
        Integer durationDays,
        List<String> skills,
        String price,
        String icon,
        BigDecimal certificationFee,
        boolean published
) {
    public static InternshipResponse from(Internship internship) {
        return new InternshipResponse(
                internship.getId(),
                internship.getSlug(),
                internship.getTitle(),
                internship.getCategory(),
                internship.getDescription(),
                internship.getDifficulty(),
                internship.getDuration(),
                internship.getDurationDays(),
                internship.getSkills(),
                internship.getPrice(),
                internship.getIcon(),
                internship.getCertificationFee(),
                internship.isPublished()
        );
    }
}
