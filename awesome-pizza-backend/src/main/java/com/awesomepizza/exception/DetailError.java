package com.awesomepizza.exception;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class DetailError {
  private String field;
  private String message;
}
