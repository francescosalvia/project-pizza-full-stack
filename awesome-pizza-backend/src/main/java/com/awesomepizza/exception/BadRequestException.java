package com.awesomepizza.exception;


/** request errors (HTTP 400) */
public abstract class BadRequestException extends AwesomePizzaException {

  protected BadRequestException(String message, String code) {
    super(message, code);
  }

  protected BadRequestException(String message, Throwable cause, String code) {
    super(message, cause, code);
  }
}
