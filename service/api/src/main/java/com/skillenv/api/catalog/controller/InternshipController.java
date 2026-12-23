package com.skillenv.api.catalog.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.catalog.dto.CreateInternshipRequest;
import com.skillenv.api.catalog.dto.InternshipResponse;
import com.skillenv.api.catalog.service.InternshipCatalogService;
import com.skillenv.api.common.response.MessageResponse;

@RestController
@RequestMapping("/api/v1/internships")
public class InternshipController {

    private final InternshipCatalogService catalogService;

    public InternshipController(InternshipCatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public ResponseEntity<List<InternshipResponse>> listInternships(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(catalogService.listInternships(category, difficulty, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InternshipResponse> getInternship(@PathVariable Long id) {
        return ResponseEntity.ok(catalogService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InternshipResponse> create(@Valid @RequestBody CreateInternshipRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(catalogService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InternshipResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody CreateInternshipRequest request) {
        return ResponseEntity.ok(catalogService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MessageResponse> delete(@PathVariable Long id) {
        catalogService.delete(id);
        return ResponseEntity.ok(new MessageResponse("Internship deleted successfully."));
    }
}
