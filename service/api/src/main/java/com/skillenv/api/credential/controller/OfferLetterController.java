package com.skillenv.api.credential.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.credential.service.OfferLetterService;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.service.AuthService;

@RestController
@RequestMapping("/api/v1/offer-letters")
public class OfferLetterController {

    private final OfferLetterService offerLetterService;
    private final AuthService authService;

    public OfferLetterController(OfferLetterService offerLetterService, AuthService authService) {
        this.offerLetterService = offerLetterService;
        this.authService = authService;
    }

    @GetMapping("/me")
    public ResponseEntity<List<Map<String, Object>>> myOffers() {
        User user = authService.getCurrentUser();
        List<Map<String, Object>> result = offerLetterService.listForUser(user.getId())
                .stream()
                .map(o -> Map.<String, Object>of(
                        "id", o.getId(),
                        "offerCode", o.getOfferCode(),
                        "studentName", o.getStudentName(),
                        "internshipName", o.getInternshipName(),
                        "domain", o.getDomain(),
                        "duration", o.getDuration(),
                        "startDate", o.getStartDate().toString(),
                        "endDate", o.getEndDate().toString(),
                        "issuedAt", o.getIssuedAt().toString()
                ))
                .toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{offerCode}/download")
    public ResponseEntity<byte[]> download(@PathVariable String offerCode) {
        User user = authService.getCurrentUser();
        byte[] html = offerLetterService.generateDownloadableHtml(user, offerCode);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"offer-letter-" + offerCode + ".html\"")
                .contentType(MediaType.TEXT_HTML)
                .body(html);
    }
}
