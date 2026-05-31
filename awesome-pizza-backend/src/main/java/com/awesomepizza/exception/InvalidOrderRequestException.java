package com.awesomepizza.exception;

public class InvalidOrderRequestException extends BadRequestException {

  public InvalidOrderRequestException(String message, String code) {
    super(message, code);
  }

  public InvalidOrderRequestException(String message, Throwable cause, String code) {
    super(message, cause, code);
  }
}
