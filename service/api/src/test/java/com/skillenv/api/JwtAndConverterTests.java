package com.skillenv.api;

import java.util.List;

import org.junit.jupiter.api.Test;

import com.skillenv.api.common.util.ResourceLink;
import com.skillenv.api.common.util.ResourceListConverter;
import com.skillenv.api.common.util.StringListConverter;
import com.skillenv.api.common.util.UrlValidators;
import com.skillenv.api.identity.entity.Role;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.service.JwtService;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtAndConverterTests {

    @Test
    void jwtRoundTripAndTamperRejection() {
        JwtService jwtService = new JwtService(
                "unit-test-secret-key-must-be-at-least-32-bytes-long",
                60_000L,
                120_000L
        );

        User user = new User();
        user.setId(42L);
        user.setEmail("student@skillenv.in");
        user.setRole(Role.STUDENT);

        String token = jwtService.generateToken(user, false);
        assertEquals("student@skillenv.in", jwtService.extractEmail(token));
        assertTrue(jwtService.isTokenValid(token, "student@skillenv.in"));
        assertFalse(jwtService.isTokenValid(token, "other@skillenv.in"));

        String tampered = token.substring(0, token.length() - 2) + "xx";
        assertNull(jwtService.extractEmail(tampered));
        assertFalse(jwtService.isTokenValid(tampered, "student@skillenv.in"));
    }

    @Test
    void stringListConverterHandlesEscapesAndRoundTrip() {
        StringListConverter converter = new StringListConverter();
        List<String> input = List.of("Java", "Spring Boot", "Say \"hello\"", "Line1, Line2");
        String json = converter.convertToDatabaseColumn(input);
        List<String> restored = converter.convertToEntityAttribute(json);
        assertEquals(input, restored);
    }

    @Test
    void resourceListConverterRoundTrip() {
        ResourceListConverter converter = new ResourceListConverter();
        List<ResourceLink> input = List.of(
                new ResourceLink("Java Documentation", "https://dev.java/learn/"),
                new ResourceLink("Oracle Java Docs", "https://docs.oracle.com/en/java/")
        );
        String json = converter.convertToDatabaseColumn(input);
        List<ResourceLink> restored = converter.convertToEntityAttribute(json);
        assertEquals(input, restored);
    }

    @Test
    void urlValidatorsMatchFrontendRules() {
        assertTrue(UrlValidators.isValidGithubRepoUrl("https://github.com/octocat/hello-world"));
        assertTrue(UrlValidators.isValidGithubRepoUrl("https://www.github.com/octocat/hello-world/"));
        assertFalse(UrlValidators.isValidGithubRepoUrl("https://gitlab.com/octocat/hello-world"));
        assertFalse(UrlValidators.isValidGithubRepoUrl("https://github.com/octocat"));

        assertTrue(UrlValidators.isValidHttpUrl("https://docs.google.com/document/d/123"));
        assertFalse(UrlValidators.isValidHttpUrl("not-a-url"));
    }
}
