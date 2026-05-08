package com.intakeracing.api.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class UserContext {
  private final String demoUserId;

  public UserContext(@Value("${app.demo-user-id}") String demoUserId) {
    this.demoUserId = demoUserId;
  }

  public String resolve(String userIdHeader) {
    return userIdHeader == null || userIdHeader.isBlank() ? demoUserId : userIdHeader;
  }
}
