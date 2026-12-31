package com.skillenv.api.credential.service;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.billing.repository.PaymentRepository;
import com.skillenv.api.common.exception.BadRequestException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.credential.dto.CertificateResponse;
import com.skillenv.api.credential.dto.CertificateVerificationResponse;
import com.skillenv.api.credential.entity.Certificate;
import com.skillenv.api.credential.repository.CertificateRepository;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.internship.entity.EnrollmentStatus;
import com.skillenv.api.internship.entity.InternshipTask;
import com.skillenv.api.internship.entity.TaskStatus;
import com.skillenv.api.internship.entity.TaskSubmission;
import com.skillenv.api.internship.repository.EnrollmentRepository;
import com.skillenv.api.internship.repository.InternshipTaskRepository;
import com.skillenv.api.internship.repository.TaskSubmissionRepository;
import com.skillenv.api.internship.service.EnrollmentService;
import com.skillenv.api.notification.service.NotificationService;
import com.skillenv.api.projects.entity.MilestoneProgress;
import com.skillenv.api.projects.entity.MilestoneStatus;
import com.skillenv.api.projects.entity.ProjectSubmission;
import com.skillenv.api.projects.repository.MilestoneProgressRepository;
import com.skillenv.api.projects.repository.ProjectSubmissionRepository;

@Service
public class CertificateService {

    private static final DateTimeFormatter DISPLAY_DATE = DateTimeFormatter.ofPattern("dd MMMM yyyy");

    private final CertificateRepository certificateRepository;
    private final EnrollmentService enrollmentService;
    private final EnrollmentRepository enrollmentRepository;
    private final InternshipTaskRepository taskRepository;
    private final TaskSubmissionRepository taskSubmissionRepository;
    private final MilestoneProgressRepository milestoneProgressRepository;
    private final ProjectSubmissionRepository projectSubmissionRepository;
    private final PaymentRepository paymentRepository;
    private final GitHubAnalysisService gitHubAnalysisService;
    private final NotificationService notificationService;
    private final boolean paymentRequired;

    public CertificateService(
            CertificateRepository certificateRepository,
            EnrollmentService enrollmentService,
            EnrollmentRepository enrollmentRepository,
            InternshipTaskRepository taskRepository,
            TaskSubmissionRepository taskSubmissionRepository,
            MilestoneProgressRepository milestoneProgressRepository,
            ProjectSubmissionRepository projectSubmissionRepository,
            PaymentRepository paymentRepository,
            GitHubAnalysisService gitHubAnalysisService,
            NotificationService notificationService,
            @Value("${app.certificate.payment-required:true}") boolean paymentRequired) {
        this.certificateRepository = certificateRepository;
        this.enrollmentService = enrollmentService;
        this.enrollmentRepository = enrollmentRepository;
        this.taskRepository = taskRepository;
        this.taskSubmissionRepository = taskSubmissionRepository;
        this.milestoneProgressRepository = milestoneProgressRepository;
        this.projectSubmissionRepository = projectSubmissionRepository;
        this.paymentRepository = paymentRepository;
        this.gitHubAnalysisService = gitHubAnalysisService;
        this.notificationService = notificationService;
        this.paymentRequired = paymentRequired;
    }

    @Transactional(readOnly = true)
    public CertificateResponse getCertificateStatus(User user, Long internshipId) {
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), internshipId);
        return buildResponse(user, enrollment);
    }

    @Transactional(readOnly = true)
    public boolean isEligible(Enrollment enrollment) {
        return evaluateRequirements(enrollment).stream()
                .allMatch(item -> "completed".equals(item.status()));
    }

    @Transactional
    public Map<String, Object> analyzeFinalProjectGitHub(User user, Long internshipId) {
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), internshipId);
        ProjectSubmission finalProject = findFinalProject(enrollment);
        if (finalProject == null || finalProject.getGithubUrl() == null || finalProject.getGithubUrl().isBlank()) {
            throw new BadRequestException("Submit your final project with a GitHub repository URL before running analysis.");
        }

        GitHubAnalysisService.AnalysisResult result = gitHubAnalysisService.analyzeRepository(finalProject.getGithubUrl());
        finalProject.setGithubAnalysisStatus(result.status());
        finalProject.setGithubAnalysisScore(result.score());
        finalProject.setGithubAnalysisSummary(result.summary());
        finalProject.setGithubAnalyzedAt(LocalDateTime.now());
        projectSubmissionRepository.save(finalProject);

        notificationService.create(
                user,
                "GitHub Analysis Complete",
                "Score: " + result.score() + "/100 (" + result.status() + ") — " + result.summary(),
                "GITHUB_ANALYSIS"
        );

        return Map.of(
                "status", result.status(),
                "score", result.score(),
                "summary", result.summary(),
                "githubUrl", finalProject.getGithubUrl()
        );
    }

    @Transactional
    public CertificateResponse issueCertificate(User user, Long internshipId) {
        Enrollment enrollment = enrollmentService.getActiveEnrollment(user.getId(), internshipId);

        Certificate existing = certificateRepository.findByEnrollmentId(enrollment.getId()).orElse(null);
        if (existing != null) {
            return buildResponse(user, enrollment);
        }

        // Auto-run GitHub analysis if a repo is submitted and not yet analyzed
        ProjectSubmission finalProject = findFinalProject(enrollment);
        if (finalProject != null && finalProject.getGithubUrl() != null && !finalProject.getGithubUrl().isBlank()
                && "NOT_RUN".equals(finalProject.getGithubAnalysisStatus())) {
            GitHubAnalysisService.AnalysisResult result = gitHubAnalysisService.analyzeRepository(finalProject.getGithubUrl());
            finalProject.setGithubAnalysisStatus(result.status());
            finalProject.setGithubAnalysisScore(result.score());
            finalProject.setGithubAnalysisSummary(result.summary());
            finalProject.setGithubAnalyzedAt(LocalDateTime.now());
            projectSubmissionRepository.save(finalProject);
        }

        if (!isEligible(enrollment)) {
            throw new BadRequestException("Complete all milestones, daily tasks, final project, and GitHub analysis check before issuing a certificate.");
        }

        String paymentStatus = resolvePaymentStatus(user.getId(), enrollment);
        if (paymentRequired && !"paid".equals(paymentStatus)) {
            throw new BadRequestException("Complete the certification payment before issuing the certificate.");
        }

        String certCode = generateCertificateCode();
        Certificate certificate = new Certificate();
        certificate.setCertificateId(certCode);
        certificate.setUser(user);
        certificate.setEnrollment(enrollment);
        certificate.setStudentName(user.getFullName());
        certificate.setInternshipName(enrollment.getInternship().getTitle());
        certificate.setDomain(enrollment.getInternship().getCategory());
        certificate.setDuration(enrollment.getInternship().getDuration());
        certificate.setStartDate(enrollment.getStartDate());
        certificate.setEndDate(enrollment.getEndDate());
        certificate.setGithubRepoUrl(finalProject != null ? finalProject.getGithubUrl() : null);
        certificate.setGithubScore(finalProject != null ? finalProject.getGithubAnalysisScore() : null);
        certificate.setRevoked(false);
        certificateRepository.save(certificate);

        enrollment.setStatus(EnrollmentStatus.COMPLETED);
        enrollmentRepository.save(enrollment);

        notificationService.create(
                user,
                "Certificate Issued!",
                "Congratulations! Your verified certificate ID is " + certCode + ".",
                "CERTIFICATE"
        );

        return buildResponse(user, enrollment);
    }

    @Transactional(readOnly = true)
    public CertificateVerificationResponse verify(String certificateId) {
        Certificate certificate = certificateRepository.findByCertificateIdIgnoreCase(certificateId.trim())
                .orElse(null);
        if (certificate == null) {
            return new CertificateVerificationResponse(
                    false, false, certificateId, null, null, null, null, null, null, null, "Certificate not found."
            );
        }
        if (certificate.isRevoked()) {
            return new CertificateVerificationResponse(
                    false, true, certificate.getCertificateId(), certificate.getStudentName(),
                    certificate.getInternshipName(), certificate.getDomain(), certificate.getDuration(),
                    certificate.getStartDate(), certificate.getEndDate(), certificate.getIssuedAt(),
                    "This certificate has been revoked."
            );
        }
        return new CertificateVerificationResponse(
                true, false, certificate.getCertificateId(), certificate.getStudentName(),
                certificate.getInternshipName(), certificate.getDomain(), certificate.getDuration(),
                certificate.getStartDate(), certificate.getEndDate(), certificate.getIssuedAt(),
                "Certificate verified successfully."
        );
    }

    @Transactional(readOnly = true)
    public byte[] generateDownloadableCertificate(User user, String certificateId) {
        Certificate certificate = certificateRepository.findByCertificateIdIgnoreCase(certificateId.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Certificate not found."));
        if (!certificate.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You do not own this certificate.");
        }
        String html = """
                <!DOCTYPE html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8" />
                  <title>Skillenv Certificate - %s</title>
                  <style>
                    body { font-family: Arial, sans-serif; background: #F8F9FC; padding: 40px; text-align: center; }
                    .card { max-width: 780px; margin: auto; background: #fff; border: 4px solid #635BDB; border-radius: 16px; padding: 56px 40px; }
                    .eyebrow { color: #635BDB; letter-spacing: 3px; font-size: 13px; text-transform: uppercase; font-weight: bold; }
                    h1 { font-size: 38px; margin: 20px 0 8px; color: #171923; }
                    h2 { font-size: 24px; color: #635BDB; margin: 16px 0; }
                    p { color: #475467; line-height: 1.6; }
                    .meta { margin-top: 32px; font-size: 13px; color: #667085; }
                  </style>
                </head>
                <body>
                  <div class="card">
                    <div class="eyebrow">Certificate of Completion</div>
                    <h1>%s</h1>
                    <p>has successfully completed the</p>
                    <h2>%s</h2>
                    <p>Duration: %s &middot; %s to %s</p>
                    <p>GitHub Evaluation Score: <strong>%s</strong></p>
                    <div class="meta">
                      Certificate ID: <strong>%s</strong><br/>
                      Issued by skillenv.in on %s
                    </div>
                  </div>
                </body>
                </html>
                """.formatted(
                certificate.getCertificateId(),
                certificate.getStudentName(),
                certificate.getInternshipName(),
                certificate.getDuration(),
                certificate.getStartDate().format(DISPLAY_DATE),
                certificate.getEndDate().format(DISPLAY_DATE),
                certificate.getGithubScore() != null ? certificate.getGithubScore() + "/100" : "Verified",
                certificate.getCertificateId(),
                certificate.getIssuedAt().toLocalDate().format(DISPLAY_DATE)
        );
        return html.getBytes(StandardCharsets.UTF_8);
    }

    private CertificateResponse buildResponse(User user, Enrollment enrollment) {
        List<CertificateResponse.CertificateRequirementItem> requirements = evaluateRequirements(enrollment);
        long completedCount = requirements.stream().filter(r -> "completed".equals(r.status())).count();
        int progress = requirements.isEmpty() ? 0 : (int) Math.round((completedCount * 100.0) / requirements.size());
        boolean eligible = completedCount == requirements.size();

        Certificate issued = certificateRepository.findByEnrollmentId(enrollment.getId()).orElse(null);
        String paymentStatus = resolvePaymentStatus(user.getId(), enrollment);

        return new CertificateResponse(
                user.getFullName(),
                enrollment.getInternship().getTitle(),
                enrollment.getInternship().getCategory(),
                enrollment.getInternship().getDuration(),
                enrollment.getStartDate().format(DISPLAY_DATE),
                enrollment.getEndDate().format(DISPLAY_DATE),
                issued != null ? issued.getCertificateId() : null,
                issued != null && !issued.isRevoked(),
                eligible,
                progress,
                paymentStatus,
                requirements
        );
    }

    private List<CertificateResponse.CertificateRequirementItem> evaluateRequirements(Enrollment enrollment) {
        List<InternshipTask> tasks = taskRepository
                .findByInternshipIdOrderByDayNumberAscIdAsc(enrollment.getInternship().getId());
        List<TaskSubmission> taskSubmissions = taskSubmissionRepository.findByEnrollmentId(enrollment.getId());
        long approvedTasks = taskSubmissions.stream().filter(s -> s.getStatus() == TaskStatus.APPROVED).count();
        long submittedTasks = taskSubmissions.stream().filter(s -> s.getStatus() == TaskStatus.SUBMITTED).count();

        String req1Status = (!tasks.isEmpty() && approvedTasks >= tasks.size())
                ? "completed"
                : (submittedTasks > 0 ? "in-review" : "pending");

        List<MilestoneProgress> milestones = milestoneProgressRepository
                .findByEnrollmentIdOrderByMilestoneSequenceOrderAsc(enrollment.getId());
        long completedMilestones = milestones.stream().filter(m -> m.getStatus() == MilestoneStatus.COMPLETED).count();
        long reviewMilestones = milestones.stream().filter(m -> m.getStatus() == MilestoneStatus.UNDER_REVIEW).count();

        String req2Status = (!milestones.isEmpty() && completedMilestones >= milestones.size())
                ? "completed"
                : (reviewMilestones > 0 ? "in-review" : "pending");

        ProjectSubmission finalProject = findFinalProject(enrollment);
        String req3Status = "pending";
        String req4Status = "pending";
        String req5Status = "pending";

        if (finalProject != null) {
            boolean hasRepo = finalProject.getGithubUrl() != null && !finalProject.getGithubUrl().isBlank();
            boolean hasDocs = finalProject.getDocumentationUrl() != null && !finalProject.getDocumentationUrl().isBlank();
            req3Status = hasRepo ? "completed" : "pending";
            req4Status = hasDocs ? "completed" : "pending";
            String ghStatus = finalProject.getGithubAnalysisStatus();
            if ("APPROVED".equals(finalProject.getStatus().name())
                    || "PASSED".equals(ghStatus)
                    || "PASSED_WITH_FALLBACK".equals(ghStatus)) {
                req5Status = "completed";
            } else if ("SUBMITTED".equals(finalProject.getStatus().name())
                    || "UNDER_REVIEW".equals(finalProject.getStatus().name())) {
                req5Status = "in-review";
            }
        }

        return List.of(
                new CertificateResponse.CertificateRequirementItem(
                        "requirement-1",
                        "Complete daily learning tasks",
                        "Complete all assigned daily learning activities and coding exercises.",
                        req1Status
                ),
                new CertificateResponse.CertificateRequirementItem(
                        "requirement-2",
                        "Complete all milestones",
                        "Finish all internship milestones and receive approval.",
                        req2Status
                ),
                new CertificateResponse.CertificateRequirementItem(
                        "requirement-3",
                        "Submit final project",
                        "Submit your completed project with its GitHub repository.",
                        req3Status
                ),
                new CertificateResponse.CertificateRequirementItem(
                        "requirement-4",
                        "Submit project documentation",
                        "Provide project overview, setup instructions and technical documentation.",
                        req4Status
                ),
                new CertificateResponse.CertificateRequirementItem(
                        "requirement-5",
                        "Pass GitHub & project evaluation",
                        "Pass automated GitHub repository analysis and final project evaluation.",
                        req5Status
                )
        );
    }

    private ProjectSubmission findFinalProject(Enrollment enrollment) {
        List<ProjectSubmission> projects = projectSubmissionRepository.findByEnrollmentId(enrollment.getId());
        return projects.stream()
                .filter(p -> p.getProject().isFinalProject())
                .findFirst()
                .orElse(projects.isEmpty() ? null : projects.get(0));
    }

    private String resolvePaymentStatus(Long userId, Enrollment enrollment) {
        if (!paymentRequired) {
            return "not-required";
        }
        boolean paid = paymentRepository.existsByEnrollmentIdAndStatus(enrollment.getId(), "PAID")
                || paymentRepository.existsByUserIdAndInternshipIdAndStatus(userId, enrollment.getInternship().getId(), "PAID");
        return paid ? "paid" : "pending";
    }

    private String generateCertificateCode() {
        String shortHex = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "SKV-" + LocalDate.now().getYear() + "-" + shortHex;
    }
}
