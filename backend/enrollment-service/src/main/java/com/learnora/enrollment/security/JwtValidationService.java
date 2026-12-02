package com.learnora.enrollment.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Set;

/**
 * Validates HS256 JWT tokens issued by Learnora Auth Service using the shared JWT_SECRET.
 */
@Service
public class JwtValidationService {

    private static final int MIN_SECRET_BYTES = 32;
    private static final Set<String> ALLOWED_ROLES = Set.of("STUDENT", "ADMIN");

    private final SecretKey signingKey;

    public JwtValidationService(@Value("${learnora.jwt.secret:}") String secret) {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                "JWT_SECRET must be provided via environment variable and must not be blank."
            );
        }
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < MIN_SECRET_BYTES) {
            throw new IllegalStateException(
                "JWT_SECRET must be at least 32 bytes (256 bits) for HS256 verification."
            );
        }
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
    }

    public Claims parseAndValidate(String token) {
        return Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }

    public Long extractUserId(Claims claims) {
        Object userIdClaim = claims.get("userId");
        if (userIdClaim instanceof Number num) {
            return num.longValue();
        }
        String subject = claims.getSubject();
        if (subject == null || subject.isBlank()) {
            throw new IllegalArgumentException("JWT subject/userId claim is missing.");
        }
        return Long.valueOf(subject);
    }

    public String extractEmail(Claims claims) {
        return claims.get("email", String.class);
    }

    public String extractRole(Claims claims) {
        String roleClaim = claims.get("role", String.class);
        if (roleClaim == null || roleClaim.isBlank() || !ALLOWED_ROLES.contains(roleClaim)) {
            throw new IllegalArgumentException("JWT role claim is missing or invalid.");
        }
        return roleClaim;
    }
}
