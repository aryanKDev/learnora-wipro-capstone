package com.learnora.enrollment.exception;

/**
 * Thrown when Course Service cannot be reached or fails unexpectedly (503 Service Unavailable).
 */
public class CourseServiceUnavailableException extends RuntimeException {

    public CourseServiceUnavailableException(String message) {
        super(message);
    }
}
