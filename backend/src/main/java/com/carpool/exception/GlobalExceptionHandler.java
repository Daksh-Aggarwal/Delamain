package com.carpool.exception;

import java.util.Map;
import org.slf4j.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class GlobalExceptionHandler {
  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

  private ResponseEntity<?> error(int status, String code, String message) {
    return ResponseEntity.status(status).body(Map.of("error", code, "message", message));
  }

  @ExceptionHandler(NotFoundException.class)
  public ResponseEntity<?> missing(NotFoundException e) {
    return error(404, "NOT_FOUND", e.getMessage());
  }

  @ExceptionHandler(BadRequestException.class)
  public ResponseEntity<?> bad(BadRequestException e) {
    return error(400, "BAD_REQUEST", e.getMessage());
  }

  @ExceptionHandler(ForbiddenException.class)
  public ResponseEntity<?> forbidden(ForbiddenException e) {
    return error(403, "FORBIDDEN", e.getMessage());
  }

  @ExceptionHandler(ConflictException.class)
  public ResponseEntity<?> conflict(ConflictException e) {
    return error(409, "CONFLICT", e.getMessage());
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<?> validation(MethodArgumentNotValidException e) {
    var f = e.getBindingResult().getFieldErrors().get(0);
    return error(400, "BAD_REQUEST", f.getField() + " " + f.getDefaultMessage());
  }

  @ExceptionHandler({
    HttpMessageNotReadableException.class,
    org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class
  })
  public ResponseEntity<?> malformed(Exception e) {
    return error(400, "BAD_REQUEST", "Check the request fields and date format");
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  public ResponseEntity<?> duplicate(Exception e) {
    return error(409, "CONFLICT", "This record already exists or conflicts with another record");
  }

  @ExceptionHandler(UnauthorizedException.class)
  public ResponseEntity<?> unauthorized(UnauthorizedException e) {
    return error(401, "UNAUTHORIZED", e.getMessage());
  }

  @ExceptionHandler(org.springframework.web.servlet.resource.NoResourceFoundException.class)
  public ResponseEntity<?> unknownPath(Exception e) {
    return error(404, "NOT_FOUND", "This endpoint does not exist");
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<?> unknown(Exception e) {
    log.error("Unexpected request failure", e);
    return error(500, "INTERNAL_ERROR", "The request could not be completed. Try again.");
  }
}
