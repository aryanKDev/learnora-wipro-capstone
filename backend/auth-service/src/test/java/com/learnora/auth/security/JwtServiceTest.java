package com.learnora.auth.security;

import com.learnora.auth.entity.Role;
import com.learnora.auth.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.security.SignatureException;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String TEST_SECRET = "learnora-test-hs256-signing-secret-key-32-plus-bytes";
    private static final String OTHER_SECRET = "another-different-hs256-signing-secret-key-32-bytes";

    @Test
    void rejectsBlankOrWeakSigningSecret() {
        assertThatThrownBy(() -> new JwtService("", 86400000))
            .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> new JwtService("too-short-secret", 86400000))
            .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void generatesAndValidatesHs256TokenWithExpectedClaims() {
        JwtService jwtService = new JwtService(TEST_SECRET, 3600000);
        User user = sampleUser(42L, "ananya@example.com", Role.STUDENT);

        String token = jwtService.generateToken(user);
        Claims claims = jwtService.parseAndValidate(token);

        assertThat(claims.getSubject()).isEqualTo("42");
        assertThat(jwtService.extractUserId(claims)).isEqualTo(42L);
        assertThat(claims.get("email", String.class)).isEqualTo("ananya@example.com");
        assertThat(claims.get("fullName", String.class)).isEqualTo("Ananya Sharma");
        assertThat(jwtService.extractRole(claims)).isEqualTo(Role.STUDENT);
        assertThat(claims.getIssuedAt()).isNotNull();
        assertThat(claims.getExpiration()).isAfter(claims.getIssuedAt());
    }

    @Test
    void rejectsExpiredToken() {
        JwtService jwtService = new JwtService(TEST_SECRET, 3600000);
        User user = sampleUser(7L, "expired@example.com", Role.STUDENT);

        Instant issuedAt = Instant.now().minusSeconds(120);
        Instant expiresAt = Instant.now().minusSeconds(60);
        String expiredToken = jwtService.generateToken(user, issuedAt, expiresAt);

        assertThatThrownBy(() -> jwtService.parseAndValidate(expiredToken))
            .isInstanceOf(ExpiredJwtException.class);
    }

    @Test
    void rejectsTokenSignedWithDifferentKey() {
        JwtService issuer = new JwtService(TEST_SECRET, 3600000);
        JwtService validator = new JwtService(OTHER_SECRET, 3600000);
        User user = sampleUser(9L, "tamper@example.com", Role.ADMIN);

        String token = issuer.generateToken(user);

        assertThatThrownBy(() -> validator.parseAndValidate(token))
            .isInstanceOf(SignatureException.class);
    }

    private User sampleUser(Long id, String email, Role role) {
        User user = new User();
        user.setId(id);
        user.setFullName("Ananya Sharma");
        user.setEmail(email);
        user.setRole(role);
        user.setPasswordHash("$2a$10$placeholderhash");
        return user;
    }
}
