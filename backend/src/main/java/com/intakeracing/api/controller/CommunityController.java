package com.intakeracing.api.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.intakeracing.api.dto.CommentCreateRequest;
import com.intakeracing.api.dto.CommentDto;
import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.dto.ContentUpsertRequest;
import com.intakeracing.api.dto.InteractionDto;
import com.intakeracing.api.dto.InteractionRequest;
import com.intakeracing.api.service.CommentService;
import com.intakeracing.api.service.ContentService;
import com.intakeracing.api.service.InteractionService;
import com.intakeracing.api.service.UserContext;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/community")
public class CommunityController {
  private final ContentService contentService;
  private final CommentService commentService;
  private final InteractionService interactionService;
  private final UserContext userContext;
  private final ObjectMapper objectMapper;

  public CommunityController(
      ContentService contentService,
      CommentService commentService,
      InteractionService interactionService,
      UserContext userContext,
      ObjectMapper objectMapper
  ) {
    this.contentService = contentService;
    this.commentService = commentService;
    this.interactionService = interactionService;
    this.userContext = userContext;
    this.objectMapper = objectMapper;
  }

  @GetMapping("/posts")
  public List<ContentDto> posts(@RequestParam(required = false) String category) {
    return contentService.list("POST", null, null).stream()
        .filter(post -> category == null || category.isBlank() || category.equalsIgnoreCase(post.category()))
        .toList();
  }

  @GetMapping("/posts/{id}")
  public ContentDto post(@PathVariable String id) {
    return contentService.get(id);
  }

  @PostMapping("/posts")
  public ContentDto createPost(@Valid @RequestBody ContentUpsertRequest request) {
    ContentUpsertRequest postRequest = new ContentUpsertRequest(
        request.id(),
        "POST",
        request.title(),
        request.subtitle(),
        request.body(),
        request.category(),
        request.source(),
        "published",
        request.seriesId(),
        request.imageUrl(),
        request.tags(),
        request.data() == null ? objectMapper.valueToTree(Map.of()) : request.data(),
        request.sortOrder()
    );
    return contentService.create(postRequest);
  }

  @GetMapping("/posts/{id}/comments")
  public List<CommentDto> comments(@PathVariable String id) {
    return commentService.list("POST", id);
  }

  @PostMapping("/posts/{id}/comments")
  public CommentDto addComment(
      @RequestHeader(value = "X-User-Id", required = false) String userId,
      @PathVariable String id,
      @Valid @RequestBody CommentCreateRequest request
  ) {
    return commentService.create(userContext.resolve(userId), new CommentCreateRequest("POST", id, request.text(), request.role()));
  }

  @PostMapping("/posts/{id}/like")
  public InteractionDto like(@RequestHeader(value = "X-User-Id", required = false) String userId, @PathVariable String id) {
    return interactionService.toggle(userContext.resolve(userId), "LIKE", new InteractionRequest("POST", id, null, null));
  }

  @PostMapping("/posts/{id}/report")
  public InteractionDto report(@RequestHeader(value = "X-User-Id", required = false) String userId, @PathVariable String id) {
    return interactionService.add(userContext.resolve(userId), "REPORT", new InteractionRequest("POST", id, "社区举报", "进入审核队列"));
  }

  @PostMapping("/authors/{author}/follow")
  public InteractionDto followAuthor(@RequestHeader(value = "X-User-Id", required = false) String userId, @PathVariable String author) {
    return interactionService.toggle(userContext.resolve(userId), "FOLLOW", new InteractionRequest("AUTHOR", author, author, "社区作者关注"));
  }

  @PostMapping("/authors/{author}/block")
  public InteractionDto blockAuthor(@RequestHeader(value = "X-User-Id", required = false) String userId, @PathVariable String author) {
    return interactionService.add(userContext.resolve(userId), "BLOCK", new InteractionRequest("AUTHOR", author, author, "屏蔽作者"));
  }

  @GetMapping("/following")
  public List<InteractionDto> following(@RequestHeader(value = "X-User-Id", required = false) String userId) {
    return interactionService.list(userContext.resolve(userId), "FOLLOW", "AUTHOR");
  }

  @GetMapping("/blocked")
  public List<InteractionDto> blocked(@RequestHeader(value = "X-User-Id", required = false) String userId) {
    return interactionService.list(userContext.resolve(userId), "BLOCK", "AUTHOR");
  }

  @GetMapping("/reports")
  public List<InteractionDto> reports(@RequestHeader(value = "X-User-Id", required = false) String userId, @RequestParam(required = false) String targetType) {
    return interactionService.list(userContext.resolve(userId), "REPORT", targetType);
  }
}
