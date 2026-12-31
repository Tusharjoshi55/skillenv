package com.skillenv.api.admin.controller;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.skillenv.api.common.exception.BadRequestException;
import com.skillenv.api.common.exception.ResourceNotFoundException;

@RestController
@RequestMapping("/api/v1")
public class UploadController {

    private final Path uploadDir;

    public UploadController(@Value("${app.uploads.dir:./uploads}") String dir) {
        this.uploadDir = Path.of(dir).toAbsolutePath().normalize();
    }

    @PostMapping(value = "/admin/uploads", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> upload(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Select a file to upload.");
        }
        try {
            Files.createDirectories(uploadDir);
            String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "file";
            String safeExt = original.contains(".")
                    ? original.substring(original.lastIndexOf('.')).replaceAll("[^a-zA-Z0-9.]", "")
                    : "";
            String storedName = UUID.randomUUID().toString().replace("-", "") + safeExt;
            Path target = uploadDir.resolve(storedName).normalize();
            if (!target.startsWith(uploadDir)) {
                throw new BadRequestException("Invalid filename.");
            }
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return ResponseEntity.ok(Map.of(
                    "filename", storedName,
                    "originalName", original,
                    "url", "/api/v1/uploads/" + storedName
            ));
        } catch (IOException ex) {
            throw new BadRequestException("Failed to store uploaded file.");
        }
    }

    @GetMapping("/uploads/{filename}")
    public ResponseEntity<Resource> serve(@PathVariable String filename) {
        try {
            Path target = uploadDir.resolve(filename).normalize();
            if (!target.startsWith(uploadDir) || !Files.exists(target)) {
                throw new ResourceNotFoundException("File not found.");
            }
            Resource resource = new UrlResource(target.toUri());
            String contentType = Files.probeContentType(target);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CACHE_CONTROL, "public, max-age=86400")
                    .contentType(MediaType.parseMediaType(contentType != null ? contentType : MediaType.APPLICATION_OCTET_STREAM_VALUE))
                    .body(resource);
        } catch (IOException ex) {
            throw new ResourceNotFoundException("File not found.");
        }
    }
}
