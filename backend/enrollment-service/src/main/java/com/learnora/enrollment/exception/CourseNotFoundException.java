package com.learnora.enrollment.exception;

/**
 * Thrown when the target course ID does not exist in Course Service (404 Not Found).
 */
public class CourseNotFoundException extends RuntimeException {

    public CourseNotFoundException(Long courseId) {
        super("Course not found with id: " + courseId);
    }
}
