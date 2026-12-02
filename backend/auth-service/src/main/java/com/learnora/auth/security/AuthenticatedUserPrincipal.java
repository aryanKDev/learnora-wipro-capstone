package com.learnora.auth.security;

import com.learnora.auth.entity.Role;

/**
 * Authenticated user identity populated into SecurityContextHolder after JWT verification.
 */
public record AuthenticatedUserPrincipal(
    Long userId,
    String email,
    Role role
) {
}
