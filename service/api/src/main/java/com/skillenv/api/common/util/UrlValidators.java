package com.skillenv.api.common.util;

import java.util.regex.Pattern;

public final class UrlValidators {

    public static final Pattern GITHUB_REPO_PATTERN =
            Pattern.compile("^https://(www\\.)?github\\.com/[^/]+/[^/]+/?$");

    public static final Pattern HTTP_URL_PATTERN =
            Pattern.compile("^https?://.+\\..+");

    private UrlValidators() {
    }

    public static boolean isValidGithubRepoUrl(String url) {
        return url != null && GITHUB_REPO_PATTERN.matcher(url.trim()).matches();
    }

    public static boolean isValidHttpUrl(String url) {
        return url != null && HTTP_URL_PATTERN.matcher(url.trim()).matches();
    }
}
