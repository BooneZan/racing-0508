package com.intakeracing.api.controller;

import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.service.HomeService;
import com.intakeracing.api.service.UserContext;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HomeController {
  private final HomeService homeService;
  private final UserContext userContext;

  public HomeController(HomeService homeService, UserContext userContext) {
    this.homeService = homeService;
    this.userContext = userContext;
  }

  @GetMapping("/home")
  public Map<String, Object> home(@RequestHeader(value = "X-User-Id", required = false) String userId) {
    return homeService.overview(userContext.resolve(userId));
  }

  @GetMapping("/home/race-spotlight")
  public Map<String, Object> raceSpotlight() {
    return homeService.raceSpotlight();
  }

  @GetMapping("/focus/feed")
  public List<ContentDto> focusFeed(@RequestHeader(value = "X-User-Id", required = false) String userId) {
    return homeService.focusFeed(userContext.resolve(userId));
  }
}
