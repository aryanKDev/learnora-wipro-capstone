package com.learnora.auth.exception;

/**
 * Thrown when attempting to register with an email address already in use.
 */
public class EmailAlreadyExistsException extends RuntimeException {

    public EmailAlreadyExistsException(String message) {
        super(message);
    }
}
