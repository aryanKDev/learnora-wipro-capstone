package com.learnora.auth.dto;

import com.learnora.auth.entity.Role;
import com.learnora.auth.entity.User;

/**
 * Compact user profile embedded in AuthResponse on login.
 */
public record UserSummaryResponse(
    Long id,
    String fullName,
    String email,
    Role role
) {
    public static UserSummaryResponse fromEntity(User user) {
        return new UserSummaryResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole()
        );
    }
}
