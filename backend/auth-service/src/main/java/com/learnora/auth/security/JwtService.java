package com.learnora.auth.security;

import com.learnora.auth.entity.Role;
import com.learnora.auth.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

/**
 * HS256 JWT issuer and validator shared across Learnora's token contract.
 */
@Service
public class JwtService {

    private static final int MIN_SECRET_BYTES = 32;

    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(
        @Value("${learnora.jwt.secret:}") String secret,
        @Value("${learnora.jwt.expiration-ms:86400000}") long expirationMs
    ) {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException(
                "JWT_SECRET must be provided via environment variable and must not be blank."
            );
        }
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < MIN_SECRET_BYTES) {
            throw new IllegalStateException(
                "JWT_SECRET must be at least 32 bytes (256 bits) for HS256 signing."
            );
        }
        if (expirationMs <= 0) {
            throw new IllegalStateException("JWT expiration duration must be positive.");
        }
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
        this.expirationMs = expirationMs;
    }

    public String generateToken(User user) {
        Instant now = Instant.now();
        return generateToken(user, now, now.plusMillis(expirationMs));
    }

    public String generateToken(User user, Instant issuedAt, Instant expiresAt) {
        return Jwts.builder()
            .subject(String.valueOf(user.getId()))
            .claim("userId", user.getId())
            .claim("email", user.getEmail())
            .claim("fullName", user.getFullName())
            .claim("role", user.getRole().name())
            .issuedAt(Date.from(issuedAt))
            .expiration(Date.from(expiresAt))
            .signWith(signingKey, Jwts.SIG.HS256)
            .compact();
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
        return Long.valueOf(claims.getSubject());
    }

    public Role extractRole(Claims claims) {
        String roleClaim = claims.get("role", String.class);
        if (roleClaim == null || roleClaim.isBlank()) {
            throw new IllegalArgumentException("JWT role claim is missing.");
        }
        return Role.valueOf(roleClaim);
    }

    public long getExpirationMs() {
        return expirationMs;
    }
}
