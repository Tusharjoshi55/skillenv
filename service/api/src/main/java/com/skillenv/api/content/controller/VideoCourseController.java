package com.skillenv.api.content.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.content.dto.VideoCourseResponse;
import com.skillenv.api.content.service.VideoCourseService;

@RestController
@RequestMapping("/api/v1/internships/{internshipId}/videos")
public class VideoCourseController {

    private final VideoCourseService videoCourseService;

    public VideoCourseController(VideoCourseService videoCourseService) {
        this.videoCourseService = videoCourseService;
    }

    @GetMapping
    public ResponseEntity<List<VideoCourseResponse>> list(@PathVariable Long internshipId) {
        return ResponseEntity.ok(videoCourseService.listPublished(internshipId));
    }
}
