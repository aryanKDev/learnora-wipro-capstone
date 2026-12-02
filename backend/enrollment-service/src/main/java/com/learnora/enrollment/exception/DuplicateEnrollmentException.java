package com.learnora.enrollment.exception;

/**
 * Thrown when a student attempts to enroll in a course they are already enrolled in (409 Conflict).
 */
public class DuplicateEnrollmentException extends RuntimeException {

    public DuplicateEnrollmentException(String message) {
        super(message);
    }
}
