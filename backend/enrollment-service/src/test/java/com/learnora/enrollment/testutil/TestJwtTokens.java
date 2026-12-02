package com.learnora.enrollment.testutil;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

/**
 * Generates signed HS256 test tokens using isolated test secrets for Enrollment Service tests.
 */
public final class TestJwtTokens {

    private TestJwtTokens() {
    }

    public static String generateToken(
        String secret,
        Long userId,
        String email,
        String role,
        Instant issuedAt,
        Instant expiresAt
    ) {
        SecretKey key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        return Jwts.builder()
            .subject(String.valueOf(userId))
            .claim("userId", userId)
            .claim("email", email)
            .claim("fullName", "Test User")
            .claim("role", role)
            .issuedAt(Date.from(issuedAt))
            .expiration(Date.from(expiresAt))
            .signWith(key, Jwts.SIG.HS256)
            .compact();
    }

    public static String generateValidToken(String secret, Long userId, String email, String role) {
        Instant now = Instant.now();
        return generateToken(secret, userId, email, role, now, now.plusSeconds(3600));
    }
}
