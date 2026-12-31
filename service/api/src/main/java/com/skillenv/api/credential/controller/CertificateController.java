package com.skillenv.api.credential.controller;

import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.credential.dto.CertificateResponse;
import com.skillenv.api.credential.dto.CertificateVerificationResponse;
import com.skillenv.api.credential.service.CertificateService;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.service.AuthService;

@RestController
@RequestMapping("/api/v1/certificates")
public class CertificateController {

    private final CertificateService certificateService;
    private final AuthService authService;

    public CertificateController(CertificateService certificateService, AuthService authService) {
        this.certificateService = certificateService;
        this.authService = authService;
    }

    @GetMapping("/me")
    public ResponseEntity<CertificateResponse> myCertificate(
            @RequestParam(required = false) Long internshipId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(certificateService.getCertificateStatus(user, internshipId));
    }

    @PostMapping("/analyze-github")
    public ResponseEntity<Map<String, Object>> analyzeGithub(
            @RequestParam(required = false) Long internshipId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(certificateService.analyzeFinalProjectGitHub(user, internshipId));
    }

    @PostMapping("/issue")
    public ResponseEntity<CertificateResponse> issueCertificate(
            @RequestParam(required = false) Long internshipId) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(certificateService.issueCertificate(user, internshipId));
    }

    @GetMapping("/verify/{certificateId}")
    public ResponseEntity<CertificateVerificationResponse> verify(@PathVariable String certificateId) {
        return ResponseEntity.ok(certificateService.verify(certificateId));
    }

    @GetMapping("/{certificateId}/download")
    public ResponseEntity<byte[]> download(@PathVariable String certificateId) {
        User user = authService.getCurrentUser();
        byte[] content = certificateService.generateDownloadableCertificate(user, certificateId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"certificate-" + certificateId + ".html\"")
                .contentType(MediaType.TEXT_HTML)
                .body(content);
    }
}
