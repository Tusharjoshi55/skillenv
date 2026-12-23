package com.skillenv.api.identity.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.skillenv.api.common.util.StringListConverter;
import com.skillenv.api.identity.entity.User;

@Service
public class JwtService {

    private static final String HMAC_ALGO = "HmacSHA256";
    private static final String HEADER_B64 = Base64.getUrlEncoder().withoutPadding()
            .encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));

    private static final Pattern STRING_CLAIM = Pattern.compile("\"(sub|role)\"\\s*:\\s*\"((?:\\\\.|[^\"])*)\"");
    private static final Pattern LONG_CLAIM = Pattern.compile("\"(exp|iat|uid)\"\\s*:\\s*(\\d+)");

    private final byte[] secretBytes;
    private final long defaultExpirationMs;
    private final long rememberMeExpirationMs;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms:86400000}") long defaultExpirationMs,
            @Value("${app.jwt.remember-me-expiration-ms:2592000000}") long rememberMeExpirationMs) {
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalArgumentException("JWT secret must be at least 32 bytes long");
        }
        this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.defaultExpirationMs = defaultExpirationMs;
        this.rememberMeExpirationMs = rememberMeExpirationMs;
    }

    public String generateToken(User user, boolean rememberMe) {
        long nowSec = Instant.now().getEpochSecond();
        long ttlSec = (rememberMe ? rememberMeExpirationMs : defaultExpirationMs) / 1000L;
        long expSec = nowSec + ttlSec;

        String payloadJson = "{\"sub\":\"" + StringListConverter.escapeJson(user.getEmail())
                + "\",\"uid\":" + user.getId()
                + ",\"role\":\"" + user.getRole().name()
                + "\",\"iat\":" + nowSec
                + ",\"exp\":" + expSec + "}";

        String payloadB64 = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payloadJson.getBytes(StandardCharsets.UTF_8));

        String signingInput = HEADER_B64 + "." + payloadB64;
        String signatureB64 = sign(signingInput);
        return signingInput + "." + signatureB64;
    }

    public long getExpirationMs(boolean rememberMe) {
        return rememberMe ? rememberMeExpirationMs : defaultExpirationMs;
    }

    public String extractEmail(String token) {
        TokenClaims claims = parseAndValidate(token);
        return claims != null ? claims.email() : null;
    }

    public boolean isTokenValid(String token, String expectedEmail) {
        TokenClaims claims = parseAndValidate(token);
        if (claims == null) {
            return false;
        }
        return claims.email().equalsIgnoreCase(expectedEmail)
                && claims.expiresAtEpochSec() > Instant.now().getEpochSecond();
    }

    private TokenClaims parseAndValidate(String token) {
        if (token == null || token.isBlank()) {
            return null;
        }
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            return null;
        }
        String signingInput = parts[0] + "." + parts[1];
        String expectedSig = sign(signingInput);
        if (!MessageDigest.isEqual(
                expectedSig.getBytes(StandardCharsets.UTF_8),
                parts[2].getBytes(StandardCharsets.UTF_8))) {
            return null;
        }
        try {
            String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
            String email = null;
            String role = null;
            Long exp = null;
            Long uid = null;

            Matcher strMatcher = STRING_CLAIM.matcher(payloadJson);
            while (strMatcher.find()) {
                if ("sub".equals(strMatcher.group(1))) {
                    email = StringListConverter.parseJsonString("\"" + strMatcher.group(2) + "\"", 0).value();
                } else if ("role".equals(strMatcher.group(1))) {
                    role = strMatcher.group(2);
                }
            }
            Matcher numMatcher = LONG_CLAIM.matcher(payloadJson);
            while (numMatcher.find()) {
                if ("exp".equals(numMatcher.group(1))) {
                    exp = Long.parseLong(numMatcher.group(2));
                } else if ("uid".equals(numMatcher.group(1))) {
                    uid = Long.parseLong(numMatcher.group(2));
                }
            }
            if (email == null || exp == null || exp <= Instant.now().getEpochSecond()) {
                return null;
            }
            return new TokenClaims(email, uid, role, exp);
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGO);
            mac.init(new SecretKeySpec(secretBytes, HMAC_ALGO));
            byte[] signature = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(signature);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to sign JWT token", ex);
        }
    }

    private record TokenClaims(String email, Long userId, String role, long expiresAtEpochSec) {
    }
}
