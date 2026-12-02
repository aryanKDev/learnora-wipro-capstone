package com.learnora.course.security;

/**
 * Authenticated caller identity extracted exclusively from a verified Bearer JWT.
 */
public record AuthenticatedCoursePrincipal(
    Long userId,
    String email,
    String role
) {
}
