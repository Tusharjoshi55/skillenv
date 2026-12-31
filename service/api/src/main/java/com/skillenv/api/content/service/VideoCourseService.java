package com.skillenv.api.content.service;

import java.util.List;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.catalog.entity.Internship;
import com.skillenv.api.catalog.service.InternshipCatalogService;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.config.CacheConfig;
import com.skillenv.api.content.dto.UpsertVideoCourseRequest;
import com.skillenv.api.content.dto.VideoCourseResponse;
import com.skillenv.api.content.entity.VideoCourse;
import com.skillenv.api.content.repository.VideoCourseRepository;

@Service
public class VideoCourseService {

    private final VideoCourseRepository videoCourseRepository;
    private final InternshipCatalogService catalogService;

    public VideoCourseService(
            VideoCourseRepository videoCourseRepository,
            InternshipCatalogService catalogService) {
        this.videoCourseRepository = videoCourseRepository;
        this.catalogService = catalogService;
    }

    @Cacheable(cacheNames = CacheConfig.CACHE_VIDEO_COURSES, key = "#internshipId")
    @Transactional(readOnly = true)
    public List<VideoCourseResponse> listPublished(Long internshipId) {
        return videoCourseRepository
                .findByInternshipIdAndPublishedTrueOrderByModuleOrderAscIdAsc(internshipId)
                .stream()
                .map(VideoCourseResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<VideoCourseResponse> listAllAdmin(Long internshipId) {
        List<VideoCourse> list = internshipId != null
                ? videoCourseRepository.findByInternshipIdOrderByModuleOrderAscIdAsc(internshipId)
                : videoCourseRepository.findAll();
        return list.stream().map(VideoCourseResponse::from).toList();
    }

    @CacheEvict(cacheNames = CacheConfig.CACHE_VIDEO_COURSES, allEntries = true)
    @Transactional
    public VideoCourseResponse create(UpsertVideoCourseRequest request) {
        Internship internship = catalogService.getEntityById(request.internshipId());
        VideoCourse video = new VideoCourse();
        apply(video, internship, request);
        return VideoCourseResponse.from(videoCourseRepository.save(video));
    }

    @CacheEvict(cacheNames = CacheConfig.CACHE_VIDEO_COURSES, allEntries = true)
    @Transactional
    public VideoCourseResponse update(Long id, UpsertVideoCourseRequest request) {
        VideoCourse video = videoCourseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Video course not found with id: " + id));
        Internship internship = catalogService.getEntityById(request.internshipId());
        apply(video, internship, request);
        return VideoCourseResponse.from(videoCourseRepository.save(video));
    }

    @CacheEvict(cacheNames = CacheConfig.CACHE_VIDEO_COURSES, allEntries = true)
    @Transactional
    public void delete(Long id) {
        VideoCourse video = videoCourseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Video course not found with id: " + id));
        videoCourseRepository.delete(video);
    }

    private void apply(VideoCourse v, Internship internship, UpsertVideoCourseRequest r) {
        v.setInternship(internship);
        v.setModuleOrder(r.moduleOrder() != null ? r.moduleOrder() : 1);
        v.setTitle(r.title().trim());
        v.setDescription(r.description() != null ? r.description().trim() : null);
        v.setVideoUrl(r.videoUrl().trim());
        v.setThumbnailUrl(r.thumbnailUrl() != null && !r.thumbnailUrl().isBlank() ? r.thumbnailUrl().trim() : null);
        v.setDuration(r.duration() != null && !r.duration().isBlank() ? r.duration().trim() : "15 min");
        v.setPublished(r.published() == null || r.published());
    }
}
