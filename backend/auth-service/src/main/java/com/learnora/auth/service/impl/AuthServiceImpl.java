package com.learnora.auth.service.impl;

import com.learnora.auth.dto.AuthResponse;
import com.learnora.auth.dto.LoginRequest;
import com.learnora.auth.dto.RegisterRequest;
import com.learnora.auth.dto.RegisterResponse;
import com.learnora.auth.dto.UserResponse;
import com.learnora.auth.dto.UserSummaryResponse;
import com.learnora.auth.entity.Role;
import com.learnora.auth.entity.User;
import com.learnora.auth.exception.EmailAlreadyExistsException;
import com.learnora.auth.exception.InvalidCredentialsException;
import com.learnora.auth.exception.UserNotFoundException;
import com.learnora.auth.repository.UserRepository;
import com.learnora.auth.security.JwtService;
import com.learnora.auth.service.AuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/**
 * Default implementation of AuthService backed by JPA, BCrypt, and HS256 JWTs.
 */
@Service
public class AuthServiceImpl implements AuthService {

    private static final String INVALID_CREDENTIALS_MESSAGE = "Invalid email or password.";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthServiceImpl(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Override
    @Transactional
    public RegisterResponse registerStudent(RegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new EmailAlreadyExistsException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        // Public self-registration must unconditionally assign STUDENT role.
        user.setRole(Role.STUDENT);

        User saved = userRepository.save(user);
        return new RegisterResponse(
            "Student registered successfully.",
            UserResponse.fromEntity(saved)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
            .orElseThrow(() -> new InvalidCredentialsException(INVALID_CREDENTIALS_MESSAGE));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new InvalidCredentialsException(INVALID_CREDENTIALS_MESSAGE);
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(
            token,
            "Bearer",
            jwtService.getExpirationMs(),
            UserSummaryResponse.fromEntity(user)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new UserNotFoundException("Authenticated user account was not found."));
        return UserResponse.fromEntity(user);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
