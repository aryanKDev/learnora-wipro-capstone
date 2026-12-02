package com.learnora.auth.dto;

/**
 * Response payload for POST /api/auth/register (201 Created).
 */
public record RegisterResponse(
    String message,
    UserResponse user
) {
}
