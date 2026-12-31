package com.skillenv.api.catalog.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.catalog.dto.CreateInternshipRequest;
import com.skillenv.api.catalog.dto.InternshipResponse;
import com.skillenv.api.catalog.entity.Internship;
import com.skillenv.api.catalog.repository.InternshipRepository;
import com.skillenv.api.common.exception.ConflictException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.config.CacheConfig;

@Service
public class InternshipCatalogService {

    private final InternshipRepository internshipRepository;

    public InternshipCatalogService(InternshipRepository internshipRepository) {
        this.internshipRepository = internshipRepository;
    }

    @Cacheable(
            cacheNames = CacheConfig.CACHE_INTERNSHIPS,
            key = "(#category ?: '') + '|' + (#difficulty ?: '') + '|' + (#search ?: '')"
    )
    @Transactional(readOnly = true)
    public List<InternshipResponse> listInternships(String category, String difficulty, String search) {
        return internshipRepository.findByPublishedTrueOrderByIdAsc()
                .stream()
                .filter(i -> category == null || category.isBlank() || i.getCategory().equalsIgnoreCase(category.trim()))
                .filter(i -> difficulty == null || difficulty.isBlank() || i.getDifficulty().equalsIgnoreCase(difficulty.trim()))
                .filter(i -> search == null || search.isBlank()
                        || i.getTitle().toLowerCase().contains(search.trim().toLowerCase())
                        || i.getDescription().toLowerCase().contains(search.trim().toLowerCase()))
                .map(InternshipResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<InternshipResponse> listAllAdmin() {
        return internshipRepository.findAll().stream().map(InternshipResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public Internship getEntityById(Long id) {
        return internshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Internship not found with id: " + id));
    }

    @Cacheable(cacheNames = CacheConfig.CACHE_INTERNSHIP_BY_ID, key = "#id")
    @Transactional(readOnly = true)
    public InternshipResponse getById(Long id) {
        return InternshipResponse.from(getEntityById(id));
    }

    @Caching(evict = {
            @CacheEvict(cacheNames = CacheConfig.CACHE_INTERNSHIPS, allEntries = true),
            @CacheEvict(cacheNames = CacheConfig.CACHE_INTERNSHIP_BY_ID, allEntries = true)
    })
    @Transactional
    public InternshipResponse create(CreateInternshipRequest request) {
        if (internshipRepository.existsBySlug(request.slug().trim())) {
            throw new ConflictException("An internship with slug '" + request.slug() + "' already exists.");
        }
        Internship internship = new Internship();
        applyFields(internship, request);
        return InternshipResponse.from(internshipRepository.save(internship));
    }

    @Caching(evict = {
            @CacheEvict(cacheNames = CacheConfig.CACHE_INTERNSHIPS, allEntries = true),
            @CacheEvict(cacheNames = CacheConfig.CACHE_INTERNSHIP_BY_ID, allEntries = true)
    })
    @Transactional
    public InternshipResponse update(Long id, CreateInternshipRequest request) {
        Internship internship = getEntityById(id);
        if (!internship.getSlug().equalsIgnoreCase(request.slug().trim())
                && internshipRepository.existsBySlug(request.slug().trim())) {
            throw new ConflictException("An internship with slug '" + request.slug() + "' already exists.");
        }
        applyFields(internship, request);
        return InternshipResponse.from(internshipRepository.save(internship));
    }

    @Caching(evict = {
            @CacheEvict(cacheNames = CacheConfig.CACHE_INTERNSHIPS, allEntries = true),
            @CacheEvict(cacheNames = CacheConfig.CACHE_INTERNSHIP_BY_ID, allEntries = true),
            @CacheEvict(cacheNames = CacheConfig.CACHE_CURRICULUM_DAYS, allEntries = true),
            @CacheEvict(cacheNames = CacheConfig.CACHE_VIDEO_COURSES, allEntries = true)
    })
    @Transactional
    public void delete(Long id) {
        Internship internship = getEntityById(id);
        internshipRepository.delete(internship);
    }

    private void applyFields(Internship internship, CreateInternshipRequest request) {
        internship.setSlug(request.slug().trim());
        internship.setTitle(request.title().trim());
        internship.setCategory(request.category().trim());
        internship.setDescription(request.description().trim());
        internship.setDifficulty(request.difficulty().trim());
        internship.setDuration(request.duration().trim());
        internship.setDurationDays(request.durationDays());
        internship.setSkills(request.skills());
        internship.setPrice(request.price().trim());
        internship.setIcon(request.icon() != null && !request.icon().isBlank() ? request.icon().trim() : "Code");
        internship.setCertificationFee(request.certificationFee() != null ? request.certificationFee() : new BigDecimal("499.00"));
        internship.setPublished(request.published() == null || request.published());
    }
}
