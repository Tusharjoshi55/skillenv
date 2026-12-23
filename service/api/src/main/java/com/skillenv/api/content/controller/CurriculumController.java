package com.skillenv.api.content.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.content.dto.CreateCurriculumDayRequest;
import com.skillenv.api.content.dto.CurriculumDayResponse;
import com.skillenv.api.content.service.CurriculumService;

@RestController
@RequestMapping("/api/v1/internships/{internshipId}/days")
public class CurriculumController {

    private final CurriculumService curriculumService;

    public CurriculumController(CurriculumService curriculumService) {
        this.curriculumService = curriculumService;
    }

    @GetMapping
    public ResponseEntity<List<CurriculumDayResponse>> listDays(@PathVariable Long internshipId) {
        return ResponseEntity.ok(curriculumService.getDaysForInternship(internshipId));
    }

    @GetMapping("/{dayNumber}")
    public ResponseEntity<CurriculumDayResponse> getDay(
            @PathVariable Long internshipId,
            @PathVariable Integer dayNumber) {
        return ResponseEntity.ok(curriculumService.getDay(internshipId, dayNumber));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CurriculumDayResponse> addDay(
            @PathVariable Long internshipId,
            @Valid @RequestBody CreateCurriculumDayRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(curriculumService.addDay(internshipId, request));
    }
}
