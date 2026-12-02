package com.learnora.enrollment.dto;

/**
 * Field-level validation error entry inside ErrorResponse.
 */
public record FieldErrorDetail(
    String field,
    String message
) {
}
