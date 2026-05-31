package com.awesomepizza.exception;


import jakarta.validation.ConstraintViolationException;
import java.time.ZonedDateTime;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

  @ExceptionHandler(BadRequestException.class)
  public ResponseEntity<Object> handleBadRequest(BadRequestException ex, WebRequest request) {
    return buildErrorResponse(HttpStatus.BAD_REQUEST, ex.getMessage(), ex.getCode());
  }

  @ExceptionHandler(NotFoundException.class)
  public ResponseEntity<Object> handleNotFound(NotFoundException ex, WebRequest request) {
    return buildErrorResponse(HttpStatus.NOT_FOUND, ex.getMessage(), ex.getCode());
  }

  @ExceptionHandler(ConflictException.class)
  public ResponseEntity<Object> handleConflict(ConflictException ex, WebRequest request) {
    return buildErrorResponse(HttpStatus.CONFLICT, ex.getMessage(), ex.getCode());
  }

  @Override
  protected ResponseEntity<Object> handleMethodArgumentNotValid(
          MethodArgumentNotValidException ex,
          HttpHeaders headers,
          HttpStatusCode status,
          WebRequest request) {

    List<DetailError> details = ex.getBindingResult()
            .getFieldErrors()
            .stream()
            .map(this::toDetailError)
            .toList();

    ControllerExceptionResponse response = ControllerExceptionResponse.builder()
            .status(HttpStatus.BAD_REQUEST.value())
            .message("Validation failed")
            .code("VALIDATION_ERROR")
            .dateTime(ZonedDateTime.now())
            .detailErrorList(details)
            .build();

    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
  }

  @ExceptionHandler(ConstraintViolationException.class)
  public ResponseEntity<Object> handleConstraintViolation(
          ConstraintViolationException ex,
          WebRequest request) {

    List<DetailError> details = ex.getConstraintViolations()
            .stream()
            .map(violation -> new DetailError(
                    violation.getPropertyPath().toString(),
                    violation.getMessage()))
            .toList();

    ControllerExceptionResponse response = ControllerExceptionResponse.builder()
            .status(HttpStatus.BAD_REQUEST.value())
            .message("Validation failed")
            .code("VALIDATION_ERROR")
            .dateTime(ZonedDateTime.now())
            .detailErrorList(details)
            .build();

    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<Object> handleGenericException(Exception ex, WebRequest request) {
    log.error("Unexpected error", ex);

    return buildErrorResponse(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "An unexpected error occurred",
            "INTERNAL_SERVER_ERROR");
  }

  private ResponseEntity<Object> buildErrorResponse(
          HttpStatus status,
          String message,
          String code) {

    ControllerExceptionResponse response = ControllerExceptionResponse.builder()
            .status(status.value())
            .message(message)
            .code(code)
            .dateTime(ZonedDateTime.now())
            .build();

    return ResponseEntity.status(status).body(response);
  }

  private DetailError toDetailError(FieldError error) {
    return new DetailError(
            error.getField(),
            error.getDefaultMessage() != null ? error.getDefaultMessage() : "Invalid value");
  }
}