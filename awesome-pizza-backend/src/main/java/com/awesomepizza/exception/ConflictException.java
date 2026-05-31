package com.awesomepizza.exception;

/** request errors (HTTP 409) */
public abstract class ConflictException extends AwesomePizzaException {

  protected ConflictException(String message, String code) {
    super(message, code);
  }

  protected ConflictException(String message, Throwable cause, String code) {
    super(message, cause, code);
  }
}
