package com.learnora.auth.dto;

/**
 * Response payload for POST /api/auth/login (200 OK).
 */
public record AuthResponse(
    String token,
    String tokenType,
    long expiresInMs,
    UserSummaryResponse user
) {
}
