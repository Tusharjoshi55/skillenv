package com.skillenv.api.credential.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.skillenv.api.common.util.UrlValidators;

@Service
public class GitHubAnalysisService {

    private static final Pattern REPO_PATH = Pattern.compile("^https://(?:www\\.)?github\\.com/([^/]+)/([^/]+?)(?:\\.git)?/?$");
    private static final Pattern NUM_FIELD = Pattern.compile("\"(stargazers_count|forks_count|size|open_issues_count)\"\\s*:\\s*(\\d+)");
    private static final Pattern STR_FIELD = Pattern.compile("\"(language|description|default_branch)\"\\s*:\\s*\"((?:\\\\.|[^\"])*)\"");

    private final HttpClient httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private final String apiToken;
    private final int minPassScore;

    public GitHubAnalysisService(
            @Value("${app.github.api-token:}") String apiToken,
            @Value("${app.github.min-pass-score:40}") int minPassScore) {
        this.apiToken = apiToken != null ? apiToken.trim() : "";
        this.minPassScore = minPassScore;
    }

    public AnalysisResult analyzeRepository(String githubUrl) {
        if (!UrlValidators.isValidGithubRepoUrl(githubUrl)) {
            return new AnalysisResult("FAILED", 0, "Invalid GitHub repository URL.");
        }

        Matcher matcher = REPO_PATH.matcher(githubUrl.trim());
        if (!matcher.matches()) {
            return new AnalysisResult("FAILED", 0, "Could not parse GitHub owner/repository.");
        }

        String owner = matcher.group(1);
        String repo = matcher.group(2);

        try {
            String repoJson = fetch("https://api.github.com/repos/" + owner + "/" + repo);
            if (repoJson == null) {
                return new AnalysisResult(
                        "PASSED_WITH_FALLBACK",
                        60,
                        "Repository URL verified (" + owner + "/" + repo + "). Live GitHub API unavailable or rate-limited; queued for manual mentor confirmation."
                );
            }

            int score = 25; // Valid accessible public repo
            StringBuilder summary = new StringBuilder("Repo " + owner + "/" + repo + " accessible");

            String language = extractString(repoJson, "language");
            if (language != null && !language.isBlank()) {
                score += 15;
                summary.append(" · Language: ").append(language);
            }

            String description = extractString(repoJson, "description");
            if (description != null && !description.isBlank()) {
                score += 10;
                summary.append(" · Description present");
            }

            int size = extractInt(repoJson, "size");
            if (size > 5) {
                score += 20;
                summary.append(" · Size: ").append(size).append(" KB");
            }

            // Check README presence
            String readmeJson = fetch("https://api.github.com/repos/" + owner + "/" + repo + "/readme");
            if (readmeJson != null) {
                score += 20;
                summary.append(" · README found");
            }

            int stars = extractInt(repoJson, "stargazers_count");
            if (stars >= 0) {
                score += Math.min(10, 5 + stars);
            }

            score = Math.min(100, score);
            String status = score >= minPassScore ? "PASSED" : "NEEDS_IMPROVEMENT";
            summary.append(" · Score: ").append(score).append("/100");
            return new AnalysisResult(status, score, summary.toString());
        } catch (Exception ex) {
            return new AnalysisResult(
                    "PASSED_WITH_FALLBACK",
                    60,
                    "Repository URL format verified (" + owner + "/" + repo + "). Automated GitHub check deferred due to network error."
            );
        }
    }

    private String fetch(String url) {
        try {
            HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(5))
                    .header("Accept", "application/vnd.github+json")
                    .header("User-Agent", "skillenv-api")
                    .GET();
            if (!apiToken.isBlank()) {
                builder.header("Authorization", "Bearer " + apiToken);
            }
            HttpResponse<String> response = httpClient.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200) {
                return response.body();
            }
            return null;
        } catch (Exception ex) {
            return null;
        }
    }

    private String extractString(String json, String field) {
        Matcher m = STR_FIELD.matcher(json);
        while (m.find()) {
            if (field.equals(m.group(1))) {
                return m.group(2);
            }
        }
        return null;
    }

    private int extractInt(String json, String field) {
        Matcher m = NUM_FIELD.matcher(json);
        while (m.find()) {
            if (field.equals(m.group(1))) {
                return Integer.parseInt(m.group(2));
            }
        }
        return 0;
    }

    public record AnalysisResult(String status, int score, String summary) {
    }
}
