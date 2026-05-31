package com.awesomepizza.exception;

public class OrderAlreadyInProgressException extends ConflictException {

  public OrderAlreadyInProgressException(String message, String code) {
    super(message, code);
  }
}

