package com.learnora.enrollment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/**
 * Request payload for creating a student enrollment.
 * Student identity is derived strictly from the authenticated JWT principal.
 */
public class EnrollRequest {

    @NotNull(message = "courseId is required.")
    @Positive(message = "courseId must be a positive number.")
    private Long courseId;

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }
}
