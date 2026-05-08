package com.intakeracing.api.controller;

import com.intakeracing.api.dto.InteractionDto;
import com.intakeracing.api.dto.InteractionRequest;
import com.intakeracing.api.service.InteractionService;
import com.intakeracing.api.service.UserContext;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/interactions")
public class InteractionController {
  private final InteractionService interactionService;
  private final UserContext userContext;

  public InteractionController(InteractionService interactionService, UserContext userContext) {
    this.interactionService = interactionService;
    this.userContext = userContext;
  }

  @PostMapping("/{action}/toggle")
  public InteractionDto toggle(@RequestHeader(value = "X-User-Id", required = false) String userId, @PathVariable String action, @RequestBody InteractionRequest request) {
    return interactionService.toggle(userContext.resolve(userId), action.toUpperCase(), request);
  }

  @PostMapping("/{action}")
  public InteractionDto add(@RequestHeader(value = "X-User-Id", required = false) String userId, @PathVariable String action, @RequestBody InteractionRequest request) {
    return interactionService.add(userContext.resolve(userId), action.toUpperCase(), request);
  }

  @GetMapping("/{action}/count")
  public long count(@PathVariable String action, @RequestParam String targetType, @RequestParam String targetId) {
    return interactionService.count(action.toUpperCase(), targetType, targetId);
  }
}
