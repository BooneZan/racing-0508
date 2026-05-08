package com.intakeracing.api.controller;

import com.intakeracing.api.dto.ApiMessage;
import com.intakeracing.api.dto.CommentDto;
import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.dto.InteractionDto;
import com.intakeracing.api.dto.InteractionRequest;
import com.intakeracing.api.dto.NotificationDto;
import com.intakeracing.api.dto.ProfileDto;
import com.intakeracing.api.dto.ProfileUpdateRequest;
import com.intakeracing.api.service.CommentService;
import com.intakeracing.api.service.ContentService;
import com.intakeracing.api.service.HomeService;
import com.intakeracing.api.service.InteractionService;
import com.intakeracing.api.service.NotificationService;
import com.intakeracing.api.service.ProfileService;
import com.intakeracing.api.service.UserContext;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me")
public class ProfileController {
  private final ProfileService profileService;
  private final InteractionService interactionService;
  private final NotificationService notificationService;
  private final ContentService contentService;
  private final CommentService commentService;
  private final HomeService homeService;
  private final UserContext userContext;

  public ProfileController(
      ProfileService profileService,
      InteractionService interactionService,
      NotificationService notificationService,
      ContentService contentService,
      CommentService commentService,
      HomeService homeService,
      UserContext userContext
  ) {
    this.profileService = profileService;
    this.interactionService = interactionService;
    this.notificationService = notificationService;
    this.contentService = contentService;
    this.commentService = commentService;
    this.homeService = homeService;
    this.userContext = userContext;
  }

  @GetMapping("/profile")
  public ProfileDto profile(@RequestHeader(value = "X-User-Id", required = false) String userId) {
    return profileService.get(userContext.resolve(userId));
  }

  @PutMapping("/profile")
  public ProfileDto updateProfile(@RequestHeader(value = "X-User-Id", required = false) String userId, @RequestBody ProfileUpdateRequest request) {
    return profileService.update(userContext.resolve(userId), request);
  }

  @PatchMapping("/focus/{entityId}")
  public ProfileDto setFocus(@RequestHeader(value = "X-User-Id", required = false) String userId, @PathVariable String entityId) {
    return profileService.setFocus(userContext.resolve(userId), entityId);
  }

  @GetMapping("/focus-feed")
  public List<ContentDto> focusFeed(@RequestHeader(value = "X-User-Id", required = false) String userId) {
    return homeService.focusFeed(userContext.resolve(userId));
  }

  @GetMapping("/saved")
  public List<InteractionDto> saved(@RequestHeader(value = "X-User-Id", required = false) String userId, @RequestParam(required = false) String type) {
    return interactionService.list(userContext.resolve(userId), "SAVE", type);
  }

  @GetMapping("/saved/content")
  public List<ContentDto> savedContent(@RequestHeader(value = "X-User-Id", required = false) String userId, @RequestParam(required = false) String type) {
    List<ContentDto> items = new ArrayList<>();
    for (InteractionDto saved : interactionService.list(userContext.resolve(userId), "SAVE", type)) {
      try {
        items.add(contentService.get(saved.targetId()));
      } catch (Exception ignored) {
        // Saved records may point to future domain objects that are not content-backed yet.
      }
    }
    return items;
  }

  @PostMapping("/saved/toggle")
  public InteractionDto toggleSaved(@RequestHeader(value = "X-User-Id", required = false) String userId, @RequestBody InteractionRequest request) {
    return interactionService.toggle(userContext.resolve(userId), "SAVE", request);
  }

  @GetMapping("/comments")
  public List<CommentDto> myComments(@RequestHeader(value = "X-User-Id", required = false) String userId) {
    return commentService.listByUser(userContext.resolve(userId));
  }

  @GetMapping("/notifications")
  public Map<String, Object> notifications(@RequestHeader(value = "X-User-Id", required = false) String userId) {
    String resolved = userContext.resolve(userId);
    return Map.of(
        "unreadCount", notificationService.unreadCount(resolved),
        "items", notificationService.list(resolved)
    );
  }

  @PatchMapping("/notifications/{id}/read")
  public ApiMessage markRead(@RequestHeader(value = "X-User-Id", required = false) String userId, @PathVariable String id) {
    notificationService.markRead(userContext.resolve(userId), id);
    return new ApiMessage("notification marked as read");
  }

  @PatchMapping("/notifications/read-all")
  public ApiMessage markAllRead(@RequestHeader(value = "X-User-Id", required = false) String userId) {
    notificationService.markAllRead(userContext.resolve(userId));
    return new ApiMessage("all notifications marked as read");
  }

  @PostMapping("/notifications")
  public NotificationDto createNotification(@RequestHeader(value = "X-User-Id", required = false) String userId, @RequestBody NotificationDto request) {
    return notificationService.create(userContext.resolve(userId), request.title(), request.message(), request.type());
  }
}
