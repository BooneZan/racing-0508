package com.intakeracing.api.controller;

import com.intakeracing.api.dto.CommentCreateRequest;
import com.intakeracing.api.dto.CommentDto;
import com.intakeracing.api.service.CommentService;
import com.intakeracing.api.service.UserContext;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/comments")
public class CommentController {
  private final CommentService commentService;
  private final UserContext userContext;

  public CommentController(CommentService commentService, UserContext userContext) {
    this.commentService = commentService;
    this.userContext = userContext;
  }

  @GetMapping
  public List<CommentDto> comments(@RequestParam String targetType, @RequestParam String targetId) {
    return commentService.list(targetType, targetId);
  }

  @PostMapping
  public CommentDto create(@RequestHeader(value = "X-User-Id", required = false) String userId, @Valid @RequestBody CommentCreateRequest request) {
    return commentService.create(userContext.resolve(userId), request);
  }

  @PostMapping("/{id}/like")
  public CommentDto like(@PathVariable String id) {
    return commentService.like(id);
  }
}
