package com.intakeracing.api.service;

import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.dto.ProfileDto;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;

@Service
public class HomeService {
  private final ContentService contentService;
  private final ProfileService profileService;

  public HomeService(ContentService contentService, ProfileService profileService) {
    this.contentService = contentService;
    this.profileService = profileService;
  }

  public Map<String, Object> overview(String userId) {
    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("carousel", first("NEWS", 8));
    payload.put("raceSpotlight", raceSpotlight());
    payload.put("latestNews", first("NEWS", 6));
    payload.put("focusFeed", focusFeed(userId));
    payload.put("communityHighlights", first("POST", 4));
    payload.put("simHighlights", Map.of(
        "equipment", first("EQUIPMENT", 4),
        "games", first("GAME", 4),
        "activities", first("SIM_ACTIVITY", 4)
    ));
    return payload;
  }

  public Map<String, Object> raceSpotlight() {
    List<ContentDto> live = contentService.list("RACE", null, "LIVE");
    if (!live.isEmpty()) {
      return spotlight("LIVE", live.get(0));
    }

    List<ContentDto> upcoming = contentService.list("RACE", null, "UPCOMING");
    if (!upcoming.isEmpty()) {
      return spotlight("UPCOMING", upcoming.get(0));
    }

    Map<String, Object> empty = new LinkedHashMap<>();
    empty.put("mode", "EMPTY");
    empty.put("message", "暂无进行中或即将开始的赛事");
    return empty;
  }

  public List<ContentDto> focusFeed(String userId) {
    ProfileDto profile;
    try {
      profile = profileService.get(userId);
    } catch (Exception exception) {
      return List.of();
    }

    if (profile.focusEntityId() == null || profile.focusEntityId().isBlank()) {
      return List.of();
    }

    ContentDto focus;
    try {
      focus = contentService.get(profile.focusEntityId());
    } catch (Exception exception) {
      return List.of();
    }

    List<String> terms = focusTerms(focus);
    if (terms.isEmpty()) return List.of();

    return Stream.concat(
            contentService.list("NEWS", null, null).stream(),
            contentService.list("POST", null, null).stream()
        )
        .filter(item -> matches(item, terms))
        .limit(20)
        .toList();
  }

  private Map<String, Object> spotlight(String mode, ContentDto race) {
    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("mode", mode);
    payload.put("race", race);
    payload.put("summary", race.data().path(mode.equals("LIVE") ? "live" : "countdown"));
    return payload;
  }

  private List<ContentDto> first(String kind, int limit) {
    return contentService.list(kind, null, null).stream().limit(limit).toList();
  }

  private List<String> focusTerms(ContentDto focus) {
    List<String> terms = new ArrayList<>();
    terms.add(focus.title());
    terms.addAll(focus.tags());
    if (focus.data().has("team")) terms.add(focus.data().path("team").asText());
    if (focus.data().has("drivers")) {
      focus.data().path("drivers").forEach(driver -> terms.add(driver.asText()));
    }
    return terms.stream()
        .flatMap(term -> List.of(term.split("\\s+")).stream())
        .map(term -> term.toLowerCase(Locale.ROOT).trim())
        .filter(term -> term.length() > 2)
        .filter(term -> !term.equals("f1"))
        .distinct()
        .toList();
  }

  private boolean matches(ContentDto item, List<String> terms) {
    String haystack = String.join(" ",
        blank(item.title()),
        blank(item.subtitle()),
        blank(item.body()),
        String.join(" ", item.tags()),
        item.data().toString()
    ).toLowerCase(Locale.ROOT);
    return terms.stream().anyMatch(haystack::contains);
  }

  private String blank(String value) {
    return value == null ? "" : value;
  }
}
