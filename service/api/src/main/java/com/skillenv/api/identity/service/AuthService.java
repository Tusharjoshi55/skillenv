package com.skillenv.api.identity.service;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillenv.api.common.exception.BadRequestException;
import com.skillenv.api.common.exception.ConflictException;
import com.skillenv.api.common.exception.ResourceNotFoundException;
import com.skillenv.api.identity.dto.AuthResponse;
import com.skillenv.api.identity.dto.ChangePasswordRequest;
import com.skillenv.api.identity.dto.ForgotPasswordRequest;
import com.skillenv.api.identity.dto.ForgotPasswordResponse;
import com.skillenv.api.identity.dto.LoginRequest;
import com.skillenv.api.identity.dto.RegisterRequest;
import com.skillenv.api.identity.dto.ResetPasswordRequest;
import com.skillenv.api.identity.dto.UpdateProfileRequest;
import com.skillenv.api.identity.dto.UserResponse;
import com.skillenv.api.identity.entity.PasswordResetToken;
import com.skillenv.api.identity.entity.Role;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.repository.PasswordResetTokenRepository;
import com.skillenv.api.identity.repository.UserRepository;
import com.skillenv.api.notification.service.NotificationService;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NotificationService notificationService;
    private final long resetExpirationMinutes;

    public AuthService(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            NotificationService notificationService,
            @Value("${app.password-reset.expiration-minutes:30}") long resetExpirationMinutes) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
        this.resetExpirationMinutes = resetExpirationMinutes;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new BadRequestException("Passwords do not match.");
        }
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.STUDENT);
        user.setTermsAccepted(request.termsAccepted());
        user.setActive(true);

        User saved = userRepository.save(user);
        notificationService.create(
                saved,
                "Welcome to Skillenv!",
                "Your account is ready. Explore internships and start your learning journey.",
                "WELCOME"
        );

        String token = jwtService.generateToken(saved, false);
        return AuthResponse.bearer(token, jwtService.getExpirationMs(false), UserResponse.from(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password."));

        if (!user.isActive()) {
            throw new BadCredentialsException("Account is disabled.");
        }
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password.");
        }

        String token = jwtService.generateToken(user, request.rememberMe());
        return AuthResponse.bearer(token, jwtService.getExpirationMs(request.rememberMe()), UserResponse.from(user));
    }

    @Transactional
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {
        String email = request.email().trim().toLowerCase();
        String tokenPreview = null;

        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user != null && user.isActive()) {
            PasswordResetToken resetToken = new PasswordResetToken();
            resetToken.setUser(user);
            resetToken.setToken(UUID.randomUUID().toString());
            resetToken.setExpiresAt(LocalDateTime.now().plusMinutes(resetExpirationMinutes));
            resetToken.setUsed(false);
            tokenRepository.save(resetToken);
            tokenPreview = resetToken.getToken();
        }

        return new ForgotPasswordResponse(
                "If an account exists for that email, a password reset link has been generated.",
                tokenPreview
        );
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new BadRequestException("Passwords do not match.");
        }

        PasswordResetToken resetToken = tokenRepository.findByToken(request.token().trim())
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token."));

        if (resetToken.isUsed() || resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Invalid or expired password reset token.");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        userRepository.save(user);

        resetToken.setUsed(true);
        tokenRepository.save(resetToken);
    }

    @Transactional(readOnly = true)
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadCredentialsException("Authentication is required.");
        }
        String email = authentication.getName();
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
    }

    @Transactional
    public UserResponse updateProfile(UpdateProfileRequest request) {
        User user = getCurrentUser();
        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName().trim());
        }
        if (request.bio() != null) {
            user.setBio(request.bio().trim());
        }
        if (request.githubUsername() != null) {
            user.setGithubUsername(request.githubUsername().trim());
        }
        if (request.linkedinUrl() != null) {
            user.setLinkedinUrl(request.linkedinUrl().trim());
        }
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        if (!request.newPassword().equals(request.confirmNewPassword())) {
            throw new BadRequestException("New passwords do not match.");
        }
        User user = getCurrentUser();
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }
}
