package com.skillenv.api.coding.controller;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.coding.entity.CodeSubmission;
import com.skillenv.api.coding.repository.CodeSubmissionRepository;
import com.skillenv.api.common.exception.BadRequestException;
import com.skillenv.api.common.util.StringListConverter;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.repository.UserRepository;
import com.skillenv.api.identity.service.AuthService;
import com.skillenv.api.internship.entity.EnrollmentStatus;
import com.skillenv.api.internship.entity.TaskStatus;
import com.skillenv.api.internship.repository.EnrollmentRepository;
import com.skillenv.api.internship.repository.TaskSubmissionRepository;
import com.skillenv.api.internship.service.EnrollmentService;
import com.skillenv.api.notification.service.NotificationService;

@RestController
@RequestMapping("/api/v1/coding")
public class CodingController {

    private static final Pattern SHA_PATTERN = Pattern.compile("\"sha\"\\s*:\\s*\"([a-fA-F0-9]+)\"");
    private static final Pattern HTML_URL_PATTERN = Pattern.compile("\"html_url\"\\s*:\\s*\"([^\"]+)\"");
    private static final Pattern PUBLIC_REPOS_PATTERN = Pattern.compile("\"public_repos\"\\s*:\\s*(\\d+)");

    private final CodeSubmissionRepository submissionRepository;
    private final UserRepository userRepository;
    private final AuthService authService;
    private final EnrollmentRepository enrollmentRepository;
    private final EnrollmentService enrollmentService;
    private final TaskSubmissionRepository taskSubmissionRepository;
    private final NotificationService notificationService;
    private final HttpClient httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(6)).build();

    public CodingController(
            CodeSubmissionRepository submissionRepository,
            UserRepository userRepository,
            AuthService authService,
            EnrollmentRepository enrollmentRepository,
            EnrollmentService enrollmentService,
            TaskSubmissionRepository taskSubmissionRepository,
            NotificationService notificationService) {
        this.submissionRepository = submissionRepository;
        this.userRepository = userRepository;
        this.authService = authService;
        this.enrollmentRepository = enrollmentRepository;
        this.enrollmentService = enrollmentService;
        this.taskSubmissionRepository = taskSubmissionRepository;
        this.notificationService = notificationService;
    }

    @PostMapping("/github/connect")
    @Transactional
    public ResponseEntity<Map<String, Object>> connectGithub(@RequestBody ConnectGithubRequest request) {
        if (request.githubUsername() == null || request.githubUsername().isBlank()) {
            throw new BadRequestException("GitHub username is required.");
        }
        User user = authService.getCurrentUser();
        String username = request.githubUsername().trim().replaceAll("^@+", "");
        user.setGithubUsername(username);
        if (request.githubToken() != null && !request.githubToken().isBlank()) {
            user.setGithubAccessToken(request.githubToken().trim());
        }
        user.setGithubConnectedAt(LocalDateTime.now());
        userRepository.save(user);

        int publicRepos = fetchPublicRepoCount(username, user.getGithubAccessToken());
        notificationService.create(
                user,
                "GitHub connected",
                "Your GitHub account (@" + username + ") is connected for automated performance tracking.",
                "GITHUB"
        );

        return ResponseEntity.ok(Map.of(
                "connected", true,
                "githubUsername", username,
                "hasPushToken", user.getGithubAccessToken() != null && !user.getGithubAccessToken().isBlank(),
                "publicRepos", publicRepos,
                "connectedAt", user.getGithubConnectedAt().toString()
        ));
    }

    @GetMapping("/github/status")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> githubStatus() {
        User user = authService.getCurrentUser();
        boolean connected = user.getGithubUsername() != null && !user.getGithubUsername().isBlank();
        int publicRepos = connected ? fetchPublicRepoCount(user.getGithubUsername(), user.getGithubAccessToken()) : 0;
        return ResponseEntity.ok(Map.of(
                "connected", connected,
                "githubUsername", connected ? user.getGithubUsername() : "",
                "hasPushToken", user.getGithubAccessToken() != null && !user.getGithubAccessToken().isBlank(),
                "publicRepos", publicRepos,
                "connectedAt", user.getGithubConnectedAt() != null ? user.getGithubConnectedAt().toString() : ""
        ));
    }

    @PostMapping("/push")
    @Transactional
    public ResponseEntity<Map<String, Object>> pushCode(@RequestBody PushCodeRequest request) {
        if (request.repoName() == null || request.repoName().isBlank()) {
            throw new BadRequestException("Repository name is required.");
        }
        if (request.filePath() == null || request.filePath().isBlank()) {
            throw new BadRequestException("File path is required (e.g. src/Main.java).");
        }
        if (request.codeContent() == null || request.codeContent().isBlank()) {
            throw new BadRequestException("Code content cannot be empty.");
        }

        User user = authService.getCurrentUser();
        String repoName = request.repoName().trim();
        String filePath = request.filePath().trim().replaceAll("^/+", "");
        String commitMessage = (request.commitMessage() != null && !request.commitMessage().isBlank())
                ? request.commitMessage().trim()
                : "feat: update " + filePath + " via SkillEnv Code Lab";

        String pushStatus = "SAVED_LOCAL";
        String commitUrl = null;

        if (user.getGithubUsername() != null && !user.getGithubUsername().isBlank()
                && user.getGithubAccessToken() != null && !user.getGithubAccessToken().isBlank()) {
            String fullRepo = repoName.contains("/") ? repoName : user.getGithubUsername() + "/" + repoName;
            PushResult result = pushFileToGithub(fullRepo, filePath, request.codeContent(), commitMessage, user.getGithubAccessToken());
            pushStatus = result.status();
            commitUrl = result.commitUrl();
        }

        CodeSubmission submission = new CodeSubmission();
        submission.setUser(user);
        submission.setInternshipId(request.internshipId());
        submission.setRepoName(repoName);
        submission.setFilePath(filePath);
        submission.setLanguage(request.language() != null ? request.language() : "java");
        submission.setCodeContent(request.codeContent());
        submission.setCommitMessage(commitMessage);
        submission.setPushStatus(pushStatus);
        submission.setGithubCommitUrl(commitUrl);
        CodeSubmission saved = submissionRepository.save(submission);

        enrollmentRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(user.getId(), EnrollmentStatus.ACTIVE)
                .ifPresent(enrollmentService::recordActivity);

        return ResponseEntity.ok(Map.of(
                "id", saved.getId(),
                "repoName", saved.getRepoName(),
                "filePath", saved.getFilePath(),
                "pushStatus", saved.getPushStatus(),
                "githubCommitUrl", saved.getGithubCommitUrl() != null ? saved.getGithubCommitUrl() : "",
                "createdAt", saved.getCreatedAt().toString(),
                "message", "PUSHED".equals(pushStatus)
                        ? "Code pushed directly to your GitHub repository!"
                        : "Code saved to SkillEnv Code Lab. Add a GitHub Personal Access Token (repo scope) in GitHub Connect for direct auto-push."
        ));
    }

    @GetMapping("/submissions")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> listSubmissions() {
        User user = authService.getCurrentUser();
        List<Map<String, Object>> items = submissionRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(s -> Map.<String, Object>of(
                        "id", s.getId(),
                        "repoName", s.getRepoName(),
                        "filePath", s.getFilePath(),
                        "language", s.getLanguage(),
                        "commitMessage", s.getCommitMessage(),
                        "pushStatus", s.getPushStatus(),
                        "githubCommitUrl", s.getGithubCommitUrl() != null ? s.getGithubCommitUrl() : "",
                        "createdAt", s.getCreatedAt().toString()
                ))
                .toList();
        return ResponseEntity.ok(items);
    }

    @GetMapping("/performance")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> performance() {
        User user = authService.getCurrentUser();
        long totalSubmissions = submissionRepository.countByUserId(user.getId());
        long githubPushed = submissionRepository.countByUserIdAndPushStatus(user.getId(), "PUSHED");
        int streak = enrollmentRepository
                .findFirstByUserIdAndStatusOrderByCreatedAtDesc(user.getId(), EnrollmentStatus.ACTIVE)
                .map(e -> e.getStudyStreakDays())
                .orElse(0);
        long approvedTasks = enrollmentRepository
                .findFirstByUserIdAndStatusOrderByCreatedAtDesc(user.getId(), EnrollmentStatus.ACTIVE)
                .map(e -> taskSubmissionRepository.countByEnrollmentIdAndStatus(e.getId(), TaskStatus.APPROVED))
                .orElse(0L);
        int publicRepos = (user.getGithubUsername() != null && !user.getGithubUsername().isBlank())
                ? fetchPublicRepoCount(user.getGithubUsername(), user.getGithubAccessToken())
                : 0;
        int score = (int) Math.min(100, (githubPushed * 15) + (totalSubmissions * 5) + (approvedTasks * 15) + (streak * 5));

        return ResponseEntity.ok(Map.of(
                "githubConnected", user.getGithubUsername() != null && !user.getGithubUsername().isBlank(),
                "githubUsername", user.getGithubUsername() != null ? user.getGithubUsername() : "",
                "totalCodeSnapshots", totalSubmissions,
                "githubPushedCount", githubPushed,
                "publicRepos", publicRepos,
                "approvedTasks", approvedTasks,
                "studyStreakDays", streak,
                "performanceScore", score
        ));
    }

    private PushResult pushFileToGithub(String fullRepo, String filePath, String content, String message, String token) {
        try {
            String apiUrl = "https://api.github.com/repos/" + fullRepo + "/contents/" + filePath;
            String existingSha = null;

            HttpRequest getReq = HttpRequest.newBuilder(URI.create(apiUrl))
                    .timeout(Duration.ofSeconds(6))
                    .header("Accept", "application/vnd.github+json")
                    .header("Authorization", "Bearer " + token)
                    .header("User-Agent", "skillenv-api")
                    .GET()
                    .build();
            HttpResponse<String> getRes = httpClient.send(getReq, HttpResponse.BodyHandlers.ofString());
            if (getRes.statusCode() == 200) {
                Matcher m = SHA_PATTERN.matcher(getRes.body());
                if (m.find()) {
                    existingSha = m.group(1);
                }
            }

            String encoded = Base64.getEncoder().encodeToString(content.getBytes(StandardCharsets.UTF_8));
            String body = "{\"message\":\"" + StringListConverter.escapeJson(message)
                    + "\",\"content\":\"" + encoded + "\""
                    + (existingSha != null ? ",\"sha\":\"" + existingSha + "\"" : "")
                    + "}";

            HttpRequest putReq = HttpRequest.newBuilder(URI.create(apiUrl))
                    .timeout(Duration.ofSeconds(8))
                    .header("Accept", "application/vnd.github+json")
                    .header("Authorization", "Bearer " + token)
                    .header("User-Agent", "skillenv-api")
                    .header("Content-Type", "application/json")
                    .PUT(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            HttpResponse<String> putRes = httpClient.send(putReq, HttpResponse.BodyHandlers.ofString());
            if (putRes.statusCode() == 200 || putRes.statusCode() == 201) {
                Matcher urlM = HTML_URL_PATTERN.matcher(putRes.body());
                String htmlUrl = urlM.find() ? urlM.group(1) : "https://github.com/" + fullRepo;
                return new PushResult("PUSHED", htmlUrl);
            }
            return new PushResult("PUSH_FAILED", null);
        } catch (Exception ex) {
            return new PushResult("PUSH_FAILED", null);
        }
    }

    private int fetchPublicRepoCount(String username, String token) {
        try {
            HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create("https://api.github.com/users/" + username))
                    .timeout(Duration.ofSeconds(4))
                    .header("Accept", "application/vnd.github+json")
                    .header("User-Agent", "skillenv-api")
                    .GET();
            if (token != null && !token.isBlank()) {
                builder.header("Authorization", "Bearer " + token);
            }
            HttpResponse<String> res = httpClient.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() == 200) {
                Matcher m = PUBLIC_REPOS_PATTERN.matcher(res.body());
                if (m.find()) {
                    return Integer.parseInt(m.group(1));
                }
            }
        } catch (Exception ignored) {
        }
        return 0;
    }

    private record PushResult(String status, String commitUrl) {
    }

    public record ConnectGithubRequest(String githubUsername, String githubToken) {
    }

    public record PushCodeRequest(Long internshipId, String repoName, String filePath, String language, String codeContent, String commitMessage) {
    }
}
