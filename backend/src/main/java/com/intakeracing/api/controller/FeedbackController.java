package com.intakeracing.api.controller;

import com.intakeracing.api.dto.CommentCreateRequest;
import com.intakeracing.api.dto.CommentDto;
import com.intakeracing.api.dto.FeedbackCreateRequest;
import com.intakeracing.api.dto.FeedbackDto;
import com.intakeracing.api.dto.FeedbackUpdateRequest;
import com.intakeracing.api.service.CommentService;
import com.intakeracing.api.service.FeedbackService;
import com.intakeracing.api.service.UserContext;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {
  private final FeedbackService feedbackService;
  private final CommentService commentService;
  private final UserContext userContext;

  public FeedbackController(FeedbackService feedbackService, CommentService commentService, UserContext userContext) {
    this.feedbackService = feedbackService;
    this.commentService = commentService;
    this.userContext = userContext;
  }

  @GetMapping
  public List<FeedbackDto> list(@RequestParam(required = false) String status) {
    return feedbackService.list(status);
  }

  @GetMapping("/{id}")
  public FeedbackDto detail(@PathVariable String id) {
    return feedbackService.get(id);
  }

  @PostMapping
  public FeedbackDto create(@RequestHeader(value = "X-User-Id", required = false) String userId, @Valid @RequestBody FeedbackCreateRequest request) {
    return feedbackService.create(userContext.resolve(userId), request);
  }

  @PostMapping("/{id}/vote")
  public FeedbackDto vote(@PathVariable String id) {
    return feedbackService.vote(id);
  }

  @PatchMapping("/{id}")
  public FeedbackDto update(@PathVariable String id, @RequestBody FeedbackUpdateRequest request) {
    return feedbackService.update(id, request);
  }

  @GetMapping("/{id}/comments")
  public List<CommentDto> comments(@PathVariable String id) {
    return commentService.list("FEEDBACK", id);
  }

  @PostMapping("/{id}/comments")
  public CommentDto addComment(@RequestHeader(value = "X-User-Id", required = false) String userId, @PathVariable String id, @RequestBody CommentCreateRequest request) {
    CommentDto comment = commentService.create(userContext.resolve(userId), new CommentCreateRequest("FEEDBACK", id, request.text(), request.role()));
    feedbackService.incrementComments(id);
    return comment;
  }
}
