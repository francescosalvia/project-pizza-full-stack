package com.awesomepizza.exception;

public class OrderNotFoundException extends NotFoundException {

  public OrderNotFoundException(String message, String code) {
    super(message, code);
  }

  public OrderNotFoundException(String message, Throwable cause, String code) {
    super(message, cause, code);
  }
}
