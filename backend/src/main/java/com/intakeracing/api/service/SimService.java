package com.intakeracing.api.service;

import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.dto.EquipmentCorrectionRequest;
import com.intakeracing.api.dto.FeedbackCreateRequest;
import com.intakeracing.api.dto.FeedbackDto;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class SimService {
  private final ContentService contentService;
  private final FeedbackService feedbackService;

  public SimService(ContentService contentService, FeedbackService feedbackService) {
    this.contentService = contentService;
    this.feedbackService = feedbackService;
  }

  public Map<String, Object> hub() {
    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("equipmentCategories", equipmentCategories());
    payload.put("brands", equipmentBrands());
    payload.put("games", contentService.list("GAME", null, null));
    payload.put("activities", contentService.list("SIM_ACTIVITY", null, null));
    payload.put("setupTemplates", setupTemplates(null));
    payload.put("leagues", contentService.list("LEAGUE", null, null));
    payload.put("buyingGuides", contentService.list("BUYING_GUIDE", null, null));
    return payload;
  }

  public List<ContentDto> equipmentTypes() {
    return contentService.list("EQUIPMENT_TYPE", null, null);
  }

  public List<ContentDto> brandDirectory() {
    return contentService.list("EQUIPMENT_BRAND", null, null);
  }

  public List<ContentDto> equipment(String type, String brand) {
    String typeNeedle = lower(type);
    String brandNeedle = lower(brand);
    return contentService.list("EQUIPMENT", null, null).stream()
        .filter(item -> typeNeedle == null || lower(blank(item.category(), "")).contains(typeNeedle) || item.tags().stream().anyMatch(tag -> lower(tag).contains(typeNeedle)))
        .filter(item -> brandNeedle == null || lower(blank(item.source(), "")).contains(brandNeedle) || item.tags().stream().anyMatch(tag -> lower(tag).contains(brandNeedle)))
        .toList();
  }

  public ContentDto detail(String id) {
    return contentService.get(id);
  }

  public List<ContentDto> gameCategories() {
    return contentService.list("GAME_CATEGORY", null, null);
  }

  public List<ContentDto> games(String category) {
    String needle = lower(category);
    return contentService.list("GAME", null, null).stream()
        .filter(item -> needle == null || lower(blank(item.category(), "")).contains(needle) || item.tags().stream().anyMatch(tag -> lower(tag).contains(needle)))
        .toList();
  }

  public List<ContentDto> tracks(String gameId) {
    return filterByDataNeedle("TRACK", gameId);
  }

  public List<ContentDto> cars(String gameId) {
    return filterByDataNeedle("CAR", gameId);
  }

  public List<Map<String, Object>> equipmentCategories() {
    return contentService.list("EQUIPMENT", null, null).stream()
        .collect(Collectors.groupingBy(item -> blank(item.category(), "other"), LinkedHashMap::new, Collectors.toList()))
        .entrySet()
        .stream()
        .map(entry -> {
          Map<String, Object> row = new LinkedHashMap<>();
          row.put("category", entry.getKey());
          row.put("count", entry.getValue().size());
          row.put("items", entry.getValue());
          return row;
        })
        .toList();
  }

  public List<Map<String, Object>> equipmentBrands() {
    return contentService.list("EQUIPMENT", null, null).stream()
        .collect(Collectors.groupingBy(item -> blank(item.source(), "Unknown"), LinkedHashMap::new, Collectors.toList()))
        .entrySet()
        .stream()
        .map(entry -> {
          Map<String, Object> row = new LinkedHashMap<>();
          row.put("brand", entry.getKey());
          row.put("count", entry.getValue().size());
          row.put("items", entry.getValue());
          return row;
        })
        .toList();
  }

  public List<ContentDto> compareEquipment(List<String> ids) {
    return ids.stream()
        .filter(Objects::nonNull)
        .map(String::trim)
        .filter(id -> !id.isBlank())
        .map(contentService::get)
        .toList();
  }

  public List<ContentDto> setupTemplates(String game) {
    return contentService.list("SETUP_TEMPLATE", null, null).stream()
        .filter(item -> game == null || game.isBlank() || item.tags().stream().anyMatch(tag -> tag.equalsIgnoreCase(game)))
        .toList();
  }

  public List<ContentDto> setupShares(String game) {
    return contentService.list("SETUP_SHARE", null, null).stream()
        .filter(item -> game == null || game.isBlank() || item.tags().stream().anyMatch(tag -> tag.equalsIgnoreCase(game)))
        .toList();
  }

  public List<ContentDto> compatibility(String equipmentId, String gameId) {
    String equipmentNeedle = lower(equipmentId);
    String gameNeedle = lower(gameId);
    return contentService.list("COMPATIBILITY", null, null).stream()
        .filter(item -> equipmentNeedle == null || item.data().toString().toLowerCase(Locale.ROOT).contains(equipmentNeedle))
        .filter(item -> gameNeedle == null || item.data().toString().toLowerCase(Locale.ROOT).contains(gameNeedle))
        .toList();
  }

  public List<ContentDto> rigShowcases() {
    return contentService.list("RIG_SHOWCASE", null, null);
  }

  public List<ContentDto> activities(String kind) {
    String normalized = kind == null || kind.isBlank() ? null : kind.toUpperCase(Locale.ROOT);
    List<String> kinds = List.of("SIM_ACTIVITY", "LEAGUE", "TEAM_RECRUIT", "LAP_CHALLENGE");
    return kinds.stream()
        .filter(item -> normalized == null || item.equals(normalized))
        .flatMap(item -> contentService.list(item, null, null).stream())
        .toList();
  }

  public List<ContentDto> buyingGuides() {
    return contentService.list("BUYING_GUIDE", null, null);
  }

  public List<ContentDto> secondHand(String status) {
    return contentService.list("SECOND_HAND", null, status);
  }

  public FeedbackDto createEquipmentCorrection(String userId, String equipmentId, EquipmentCorrectionRequest request) {
    return feedbackService.create(userId, new FeedbackCreateRequest(
        request.title(),
        request.detail(),
        "内容纠错",
        "模拟 / 设备库 / " + equipmentId,
        request.tags() == null || request.tags().isEmpty()
            ? List.of("设备参数", equipmentId, blank(request.field(), "参数纠错"))
            : request.tags()
    ));
  }

  private String blank(String value, String fallback) {
    return value == null || value.isBlank() ? fallback : value;
  }

  private String lower(String value) {
    return value == null || value.isBlank() ? null : value.toLowerCase(Locale.ROOT);
  }

  private List<ContentDto> filterByDataNeedle(String kind, String needle) {
    String normalized = lower(needle);
    return contentService.list(kind, null, null).stream()
        .filter(item -> normalized == null || item.data().toString().toLowerCase(Locale.ROOT).contains(normalized))
        .toList();
  }
}
