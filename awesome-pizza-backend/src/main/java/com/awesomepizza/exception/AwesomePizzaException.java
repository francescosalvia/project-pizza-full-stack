package com.awesomepizza.exception;

import lombok.Getter;

/**
 * Base application exception for Awesome Pizza.
 * Every custom exception carries a human-readable message and a stable application code.
 */
@Getter
public abstract class AwesomePizzaException extends RuntimeException {

    private final String code;

    protected AwesomePizzaException(String message, String code) {
        super(message);
        this.code = code;
    }

    protected AwesomePizzaException(String message, Throwable cause, String code) {
        super(message, cause);
        this.code = code;
    }
}