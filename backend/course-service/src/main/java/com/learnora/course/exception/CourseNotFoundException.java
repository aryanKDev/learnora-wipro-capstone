package com.learnora.course.exception;

/**
 * Thrown when a requested course ID does not exist in learnora_course_db.
 */
public class CourseNotFoundException extends RuntimeException {

    public CourseNotFoundException(Long id) {
        super("Course not found with id: " + id);
    }
}
