package com.learnora.auth.dto;

import com.learnora.auth.entity.Role;
import com.learnora.auth.entity.User;

import java.time.Instant;

/**
 * Public user representation returned by registration and /api/auth/me.
 * Never includes passwordHash.
 */
public record UserResponse(
    Long id,
    String fullName,
    String email,
    Role role,
    Instant createdAt
) {
    public static UserResponse fromEntity(User user) {
        return new UserResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole(),
            user.getCreatedAt()
        );
    }
}
