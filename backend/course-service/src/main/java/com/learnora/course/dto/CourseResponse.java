package com.learnora.course.dto;

import com.learnora.course.entity.Course;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Response DTO representing a course record in REST responses.
 */
public record CourseResponse(
    Long id,
    String title,
    String category,
    String description,
    String duration,
    String trainer,
    BigDecimal fee,
    Instant createdAt,
    Instant updatedAt
) {
    /**
     * Maps a Course JPA entity to a CourseResponse DTO.
     */
    public static CourseResponse fromEntity(Course course) {
        return new CourseResponse(
            course.getId(),
            course.getTitle(),
            course.getCategory(),
            course.getDescription(),
            course.getDuration(),
            course.getTrainer(),
            course.getFee(),
            course.getCreatedAt(),
            course.getUpdatedAt()
        );
    }
}
