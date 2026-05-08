package com.intakeracing.api.controller;

import com.intakeracing.api.dto.ApiMessage;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestClientException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {
  @ExceptionHandler(EntityNotFoundException.class)
  public ResponseEntity<ApiMessage> notFound(EntityNotFoundException exception) {
    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ApiMessage(exception.getMessage()));
  }

  @ExceptionHandler({IllegalArgumentException.class, MethodArgumentNotValidException.class})
  public ResponseEntity<ApiMessage> badRequest(Exception exception) {
    return ResponseEntity.badRequest().body(new ApiMessage(exception.getMessage()));
  }

  @ExceptionHandler(RestClientException.class)
  public ResponseEntity<ApiMessage> upstream(RestClientException exception) {
    return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(new ApiMessage("External data provider request failed: " + exception.getMessage()));
  }
}
