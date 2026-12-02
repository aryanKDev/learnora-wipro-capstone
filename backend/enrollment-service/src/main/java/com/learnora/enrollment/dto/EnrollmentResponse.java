package com.learnora.enrollment.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.learnora.enrollment.entity.Enrollment;
import com.learnora.enrollment.entity.EnrollmentStatus;

import java.time.Instant;

/**
 * Response payload representing a persisted Learnora enrollment.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record EnrollmentResponse(
    Long id,
    Long studentId,
    Long courseId,
    String courseTitle,
    Instant enrollmentDate,
    EnrollmentStatus status
) {
    public static EnrollmentResponse fromEntity(Enrollment enrollment) {
        return new EnrollmentResponse(
            enrollment.getId(),
            enrollment.getStudentId(),
            enrollment.getCourseId(),
            null,
            enrollment.getEnrollmentDate(),
            enrollment.getStatus()
        );
    }

    public static EnrollmentResponse fromEntityWithCourseTitle(Enrollment enrollment, String courseTitle) {
        return new EnrollmentResponse(
            enrollment.getId(),
            enrollment.getStudentId(),
            enrollment.getCourseId(),
            courseTitle,
            enrollment.getEnrollmentDate(),
            enrollment.getStatus()
        );
    }
}
