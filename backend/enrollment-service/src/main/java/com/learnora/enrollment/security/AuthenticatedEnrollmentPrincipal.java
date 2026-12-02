package com.learnora.enrollment.security;

/**
 * Authenticated user identity extracted exclusively from a verified Bearer JWT.
 */
public record AuthenticatedEnrollmentPrincipal(
    Long userId,
    String email,
    String role
) {
}
