package com.learnora.auth.exception;

/**
 * Thrown on failed email/password login attempts with a generic message.
 */
public class InvalidCredentialsException extends RuntimeException {

    public InvalidCredentialsException(String message) {
        super(message);
    }
}
