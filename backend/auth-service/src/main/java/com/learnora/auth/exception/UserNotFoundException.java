package com.learnora.auth.exception;

/**
 * Thrown when an authenticated user's persisted record cannot be found.
 */
public class UserNotFoundException extends RuntimeException {

    public UserNotFoundException(String message) {
        super(message);
    }
}
