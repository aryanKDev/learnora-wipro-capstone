package com.learnora.course.dto;

/**
 * Confirmation payload returned by DELETE /api/courses/{id}.
 */
public record DeleteCourseResponse(
    String message,
    Long deletedCourseId
) {
}
