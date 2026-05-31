package com.awesomepizza.exception;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.ZonedDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;

@Data
@AllArgsConstructor
@RequiredArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ControllerExceptionResponse {

  private final Integer status;
  private final String message;
  private final String code;

  @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
  private final ZonedDateTime dateTime;

  private List<DetailError> detailErrorList;
}
