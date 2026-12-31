package com.skillenv.api.admin.controller;

import java.util.List;
import java.util.Map;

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

import com.skillenv.api.billing.repository.PaymentRepository;
import com.skillenv.api.catalog.dto.InternshipResponse;
import com.skillenv.api.catalog.repository.InternshipRepository;
import com.skillenv.api.catalog.service.InternshipCatalogService;
import com.skillenv.api.common.response.MessageResponse;
import com.skillenv.api.content.dto.CreateCurriculumDayRequest;
import com.skillenv.api.content.dto.CurriculumDayResponse;
import com.skillenv.api.content.dto.UpsertVideoCourseRequest;
import com.skillenv.api.content.dto.VideoCourseResponse;
import com.skillenv.api.content.repository.CurriculumDayRepository;
import com.skillenv.api.content.repository.VideoCourseRepository;
import com.skillenv.api.content.service.CurriculumService;
import com.skillenv.api.content.service.VideoCourseService;
import com.skillenv.api.credential.repository.CertificateRepository;
import com.skillenv.api.credential.repository.OfferLetterRepository;
import com.skillenv.api.identity.dto.UserResponse;
import com.skillenv.api.identity.repository.UserRepository;
import com.skillenv.api.internship.repository.EnrollmentRepository;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final InternshipRepository internshipRepository;
    private final InternshipCatalogService catalogService;
    private final VideoCourseRepository videoCourseRepository;
    private final VideoCourseService videoCourseService;
    private final CurriculumDayRepository curriculumDayRepository;
    private final CurriculumService curriculumService;
    private final EnrollmentRepository enrollmentRepository;
    private final PaymentRepository paymentRepository;
    private final OfferLetterRepository offerLetterRepository;
    private final CertificateRepository certificateRepository;

    public AdminController(
            UserRepository userRepository,
            InternshipRepository internshipRepository,
            InternshipCatalogService catalogService,
            VideoCourseRepository videoCourseRepository,
            VideoCourseService videoCourseService,
            CurriculumDayRepository curriculumDayRepository,
            CurriculumService curriculumService,
            EnrollmentRepository enrollmentRepository,
            PaymentRepository paymentRepository,
            OfferLetterRepository offerLetterRepository,
            CertificateRepository certificateRepository) {
        this.userRepository = userRepository;
        this.internshipRepository = internshipRepository;
        this.catalogService = catalogService;
        this.videoCourseRepository = videoCourseRepository;
        this.videoCourseService = videoCourseService;
        this.curriculumDayRepository = curriculumDayRepository;
        this.curriculumService = curriculumService;
        this.enrollmentRepository = enrollmentRepository;
        this.paymentRepository = paymentRepository;
        this.offerLetterRepository = offerLetterRepository;
        this.certificateRepository = certificateRepository;
    }

    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> overview() {
        return ResponseEntity.ok(Map.of(
                "totalUsers", userRepository.count(),
                "totalInternships", internshipRepository.count(),
                "totalVideos", videoCourseRepository.count(),
                "totalEnrollments", enrollmentRepository.count(),
                "pendingPayments", paymentRepository.countByStatus("PENDING_VERIFICATION"),
                "paidPayments", paymentRepository.countByStatus("PAID"),
                "offerLettersIssued", offerLetterRepository.count(),
                "certificatesIssued", certificateRepository.count()
        ));
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> users() {
        return ResponseEntity.ok(userRepository.findAll().stream().map(UserResponse::from).toList());
    }

    @GetMapping("/internships")
    public ResponseEntity<List<InternshipResponse>> internships() {
        return ResponseEntity.ok(catalogService.listAllAdmin());
    }

    @GetMapping("/videos")
    public ResponseEntity<List<VideoCourseResponse>> listVideos(
            @RequestParam(required = false) Long internshipId) {
        return ResponseEntity.ok(videoCourseService.listAllAdmin(internshipId));
    }

    @PostMapping("/videos")
    public ResponseEntity<VideoCourseResponse> createVideo(
            @Valid @RequestBody UpsertVideoCourseRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(videoCourseService.create(request));
    }

    @PutMapping("/videos/{id}")
    public ResponseEntity<VideoCourseResponse> updateVideo(
            @PathVariable Long id,
            @Valid @RequestBody UpsertVideoCourseRequest request) {
        return ResponseEntity.ok(videoCourseService.update(id, request));
    }

    @DeleteMapping("/videos/{id}")
    public ResponseEntity<MessageResponse> deleteVideo(@PathVariable Long id) {
        videoCourseService.delete(id);
        return ResponseEntity.ok(new MessageResponse("Video course deleted."));
    }

    @GetMapping("/materials")
    public ResponseEntity<List<CurriculumDayResponse>> listMaterials(@RequestParam Long internshipId) {
        return ResponseEntity.ok(curriculumService.getDaysForInternship(internshipId));
    }

    @PostMapping("/materials/{internshipId}")
    public ResponseEntity<CurriculumDayResponse> addMaterial(
            @PathVariable Long internshipId,
            @Valid @RequestBody CreateCurriculumDayRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(curriculumService.addDay(internshipId, request));
    }

    @PutMapping("/materials/{id}")
    public ResponseEntity<CurriculumDayResponse> updateMaterial(
            @PathVariable Long id,
            @Valid @RequestBody CreateCurriculumDayRequest request) {
        return ResponseEntity.ok(curriculumService.updateDay(id, request));
    }

    @DeleteMapping("/materials/{id}")
    public ResponseEntity<MessageResponse> deleteMaterial(@PathVariable Long id) {
        curriculumDayRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("Study material deleted."));
    }
}
