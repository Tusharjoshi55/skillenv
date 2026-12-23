package com.skillenv.api.content.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.catalog.entity.Internship;
import com.skillenv.api.catalog.service.InternshipCatalogService;
import com.skillenv.api.common.exception.ConflictException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.content.dto.CreateCurriculumDayRequest;
import com.skillenv.api.content.dto.CurriculumDayResponse;
import com.skillenv.api.content.entity.CurriculumDay;
import com.skillenv.api.content.repository.CurriculumDayRepository;

@Service
public class CurriculumService {

    private final CurriculumDayRepository curriculumDayRepository;
    private final InternshipCatalogService catalogService;

    public CurriculumService(
            CurriculumDayRepository curriculumDayRepository,
            InternshipCatalogService catalogService) {
        this.curriculumDayRepository = curriculumDayRepository;
        this.catalogService = catalogService;
    }

    @Transactional(readOnly = true)
    public List<CurriculumDayResponse> getDaysForInternship(Long internshipId) {
        catalogService.getEntityById(internshipId);
        return curriculumDayRepository.findByInternshipIdOrderByDayNumberAsc(internshipId)
                .stream()
                .map(CurriculumDayResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CurriculumDayResponse getDay(Long internshipId, Integer dayNumber) {
        CurriculumDay day = curriculumDayRepository.findByInternshipIdAndDayNumber(internshipId, dayNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Curriculum day " + dayNumber + " not found."));
        return CurriculumDayResponse.from(day);
    }

    @Transactional
    public CurriculumDayResponse addDay(Long internshipId, CreateCurriculumDayRequest request) {
        Internship internship = catalogService.getEntityById(internshipId);
        if (curriculumDayRepository.findByInternshipIdAndDayNumber(internshipId, request.day()).isPresent()) {
            throw new ConflictException("Curriculum day " + request.day() + " already exists for this internship.");
        }
        CurriculumDay day = new CurriculumDay();
        day.setInternship(internship);
        day.setDayNumber(request.day());
        day.setTitle(request.title().trim());
        day.setDuration(request.duration().trim());
        day.setTopics(request.topics());
        day.setNotes(request.notes());
        day.setPracticalTask(request.practicalTask().trim());
        day.setResources(request.resources());
        return CurriculumDayResponse.from(curriculumDayRepository.save(day));
    }
}
