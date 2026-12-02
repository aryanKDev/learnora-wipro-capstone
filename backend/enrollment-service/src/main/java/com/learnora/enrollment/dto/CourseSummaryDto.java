package com.learnora.enrollment.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.math.BigDecimal;

/**
 * Subset of Course Service GET /api/courses/{id} response used for existence verification.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record CourseSummaryDto(
    Long id,
    String title,
    String category,
    String duration,
    String trainer,
    BigDecimal fee
) {
}
