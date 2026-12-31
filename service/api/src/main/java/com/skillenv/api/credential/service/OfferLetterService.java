package com.skillenv.api.credential.service;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.common.exception.BadRequestException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.credential.entity.OfferLetter;
import com.skillenv.api.credential.repository.OfferLetterRepository;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.internship.entity.Enrollment;
import com.skillenv.api.notification.service.NotificationService;

@Service
public class OfferLetterService {

    private static final DateTimeFormatter DISPLAY_DATE = DateTimeFormatter.ofPattern("dd MMMM yyyy");

    private final OfferLetterRepository offerLetterRepository;
    private final NotificationService notificationService;

    public OfferLetterService(
            OfferLetterRepository offerLetterRepository,
            NotificationService notificationService) {
        this.offerLetterRepository = offerLetterRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public OfferLetter ensureOfferLetter(User user, Enrollment enrollment) {
        return offerLetterRepository.findByEnrollmentId(enrollment.getId())
                .orElseGet(() -> {
                    String code = "SKV-OFR-" + LocalDate.now().getYear() + "-"
                            + UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
                    OfferLetter offer = new OfferLetter();
                    offer.setOfferCode(code);
                    offer.setUser(user);
                    offer.setEnrollment(enrollment);
                    offer.setStudentName(user.getFullName());
                    offer.setInternshipName(enrollment.getInternship().getTitle());
                    offer.setDomain(enrollment.getInternship().getCategory());
                    offer.setDuration(enrollment.getInternship().getDuration());
                    offer.setStartDate(enrollment.getStartDate());
                    offer.setEndDate(enrollment.getEndDate());
                    OfferLetter saved = offerLetterRepository.save(offer);

                    notificationService.create(
                            user,
                            "Internship Offer Letter Ready!",
                            "Your offer letter (" + code + ") for " + enrollment.getInternship().getTitle() + " is ready to download.",
                            "OFFER_LETTER"
                    );
                    return saved;
                });
    }

    @Transactional(readOnly = true)
    public List<OfferLetter> listForUser(Long userId) {
        return offerLetterRepository.findByUserIdOrderByIssuedAtDesc(userId);
    }

    @Transactional(readOnly = true)
    public byte[] generateDownloadableHtml(User user, String offerCode) {
        OfferLetter offer = offerLetterRepository.findByOfferCodeIgnoreCase(offerCode.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Offer letter not found."));
        if (!offer.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You do not have access to this offer letter.");
        }

        String studentName = escapeHtml(offer.getStudentName());
        String internshipName = escapeHtml(offer.getInternshipName());
        String domain = escapeHtml(offer.getDomain());
        String duration = escapeHtml(offer.getDuration());
        String code = escapeHtml(offer.getOfferCode());

        String html = """
                <!DOCTYPE html>
                <html lang="en">
                <head>
                  <meta charset="UTF-8" />
                  <title>Internship Offer Letter - %s</title>
                  <style>
                    body { font-family: Georgia, serif; background: #F8F9FC; padding: 36px; color: #171923; }
                    .sheet { max-width: 780px; margin: auto; background: #fff; border: 1px solid #EAECF0; border-top: 8px solid #635BDB; border-radius: 12px; padding: 48px; }
                    .brand { font-family: Arial, sans-serif; color: #635BDB; font-size: 22px; font-weight: bold; }
                    .meta { font-family: Arial, sans-serif; font-size: 13px; color: #667085; margin-top: 6px; }
                    h1 { font-size: 28px; margin: 28px 0 12px; }
                    p { font-size: 15px; line-height: 1.8; color: #344054; }
                    .box { background: #F8F7FF; border: 1px solid #DCD9FF; border-radius: 10px; padding: 18px 22px; margin: 24px 0; font-family: Arial, sans-serif; font-size: 14px; }
                    .sig { margin-top: 40px; font-family: Arial, sans-serif; }
                  </style>
                </head>
                <body>
                  <div class="sheet">
                    <div class="brand">skillenv.in</div>
                    <div class="meta">Offer ID: <strong>%s</strong> &middot; Issued on %s</div>
                    <h1>Internship Offer Letter</h1>
                    <p>Dear <strong>%s</strong>,</p>
                    <p>We are pleased to offer you a structured, project-based internship position in <strong>%s</strong> (%s) at <strong>skillenv.in</strong>. Your selection reflects your commitment to hands-on engineering and practical learning.</p>
                    <div class="box">
                      <div><strong>Program:</strong> %s</div>
                      <div><strong>Domain:</strong> %s</div>
                      <div><strong>Duration:</strong> %s</div>
                      <div><strong>Start Date:</strong> %s</div>
                      <div><strong>Expected Completion:</strong> %s</div>
                    </div>
                    <p>During this internship, you will complete daily curriculum modules, practical coding assignments, milestones, and a final capstone project. Upon successful completion and GitHub repository evaluation, you will be awarded a verifiable Skillenv Certificate of Completion.</p>
                    <div class="sig">
                      <p>Sincerely,<br/><strong>Program Director, skillenv.in</strong></p>
                    </div>
                  </div>
                </body>
                </html>
                """.formatted(
                code,
                code,
                offer.getIssuedAt().toLocalDate().format(DISPLAY_DATE),
                studentName,
                internshipName,
                domain,
                internshipName,
                domain,
                duration,
                offer.getStartDate().format(DISPLAY_DATE),
                offer.getEndDate().format(DISPLAY_DATE)
        );
        return html.getBytes(StandardCharsets.UTF_8);
    }

    private String escapeHtml(String input) {
        if (input == null) return "";
        return input.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }
}
