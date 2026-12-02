package com.learnora.auth.dto;

/**
 * Field-level validation error entry inside ErrorResponse.
 */
public record FieldErrorDetail(
    String field,
    String message
) {
}
