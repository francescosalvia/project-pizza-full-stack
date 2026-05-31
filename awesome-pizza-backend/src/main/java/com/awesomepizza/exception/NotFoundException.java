package com.awesomepizza.exception;

/** request errors (HTTP 404) */
public abstract class NotFoundException extends AwesomePizzaException {

  protected NotFoundException(String message, String code) {
    super(message, code);
  }

  protected NotFoundException(String message, Throwable cause, String code) {
    super(message, cause, code);
  }
}
