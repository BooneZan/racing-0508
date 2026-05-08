package com.intakeracing.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.intakeracing.api.domain.InteractionRecord;
import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.dto.DriverRatingRequest;
import com.intakeracing.api.dto.InteractionRequest;
import com.intakeracing.api.repository.InteractionRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.DoubleSummaryStatistics;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MotorsportService {
  private final ContentService contentService;
  private final InteractionService interactionService;
  private final InteractionRepository interactionRepository;
  private final ObjectMapper objectMapper;
  private final JsonSupport json;

  public MotorsportService(
      ContentService contentService,
      InteractionService interactionService,
      InteractionRepository interactionRepository,
      ObjectMapper objectMapper,
      JsonSupport json
  ) {
    this.contentService = contentService;
    this.interactionService = interactionService;
    this.interactionRepository = interactionRepository;
    this.objectMapper = objectMapper;
    this.json = json;
  }

  public List<ContentDto> series() {
    return contentService.list("SERIES", null, null);
  }

  public List<ContentDto> news(String seriesId) {
    return contentService.list("NEWS", normalizeSeriesKey(seriesId), null);
  }

  public List<ContentDto> articles(String seriesId, String kind) {
    String normalizedKind = kind == null || kind.isBlank() ? null : kind.toUpperCase(Locale.ROOT);
    List<String> allowed = List.of("NEWS", "ANALYSIS", "INTERVIEW");
    return allowed.stream()
        .filter(item -> normalizedKind == null || item.equals(normalizedKind))
        .flatMap(item -> contentService.list(item, normalizeSeriesKey(seriesId), null).stream())
        .toList();
  }

  public List<ContentDto> circuits(String seriesId) {
    return contentService.list("CIRCUIT", normalizeSeriesKey(seriesId), null);
  }

  public List<ContentDto> teams(String seriesId) {
    return contentService.list("TEAM", normalizeSeriesKey(seriesId), null);
  }

  public List<ContentDto> drivers(String seriesId) {
    return contentService.list("DRIVER", normalizeSeriesKey(seriesId), null);
  }

  public List<ContentDto> schedule(String seriesId, Integer year) {
    return contentService.list("RACE", normalizeSeriesKey(seriesId), null).stream()
        .filter(race -> year == null || race.data().path("date").asText("").startsWith(String.valueOf(year)))
        .toList();
  }

  public List<ContentDto> standings(String seriesId, String type, Integer year) {
    String normalizedType = type == null || type.isBlank() ? "DRIVERS" : type.toUpperCase(Locale.ROOT);
    return contentService.list("STANDING", normalizeSeriesKey(seriesId), null).stream()
        .filter(item -> item.category() == null || item.category().equalsIgnoreCase(normalizedType))
        .filter(item -> year == null || item.data().path("year").asInt(year) == year)
        .toList();
  }

  public Map<String, Object> raceLive(String raceId) {
    ContentDto race = contentService.get(raceId);
    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("race", race);
    payload.put("summary", race.data().path("live"));
    payload.put("updates", liveText(raceId));
    return payload;
  }

  public JsonNode raceResults(String raceId, String session) {
    ContentDto race = contentService.get(raceId);
    if (session != null && !session.isBlank() && race.data().path("resultsBySession").has(session)) {
      return race.data().path("resultsBySession").path(session);
    }
    return race.data().path("results");
  }

  public JsonNode telemetry(String raceId) {
    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("raceId", raceId);
    payload.put("telemetry", relatedContent("TELEMETRY_SNAPSHOT", raceId));
    payload.put("weather", relatedContent("WEATHER_SNAPSHOT", raceId));
    payload.put("raceControl", relatedContent("RACE_CONTROL", raceId));
    payload.put("teamRadio", relatedContent("TEAM_RADIO", raceId));
    payload.put("lapTimes", relatedContent("LAP_TIME", raceId));
    payload.put("pitStops", relatedContent("PIT_STOP", raceId));
    return objectMapper.valueToTree(payload);
  }

  public List<ContentDto> media(String seriesId, String type) {
    List<String> mediaKinds = List.of("MEDIA", "VIDEO", "PHOTO_GALLERY");
    return mediaKinds.stream()
        .flatMap(kind -> contentService.list(kind, normalizeSeriesKey(seriesId), null).stream())
        .filter(item -> type == null || type.isBlank() || (item.category() != null && item.category().equalsIgnoreCase(type)))
        .toList();
  }

  public List<ContentDto> resultTables(String seriesId, String kind) {
    String normalizedKind = kind == null || kind.isBlank() ? null : kind.toUpperCase(Locale.ROOT);
    List<String> allowed = List.of("RACE_RESULT", "QUALIFYING_RESULT", "LAP_TIME", "PIT_STOP");
    return allowed.stream()
        .filter(item -> normalizedKind == null || item.equals(normalizedKind))
        .flatMap(item -> contentService.list(item, normalizeSeriesKey(seriesId), null).stream())
        .toList();
  }

  public List<ContentDto> liveData(String seriesId, String kind) {
    String normalizedKind = kind == null || kind.isBlank() ? null : kind.toUpperCase(Locale.ROOT);
    List<String> allowed = List.of("LIVE_TEXT", "LIVE_SESSION", "TELEMETRY_SNAPSHOT", "WEATHER_SNAPSHOT", "RACE_CONTROL", "TEAM_RADIO");
    return allowed.stream()
        .filter(item -> normalizedKind == null || item.equals(normalizedKind))
        .flatMap(item -> contentService.list(item, normalizeSeriesKey(seriesId), null).stream())
        .toList();
  }

  public Map<String, Object> driverRatings(String raceId) {
    List<InteractionRecord> ratings = interactionRepository.findByActionAndTargetTypeOrderByCreatedAtDesc("DRIVER_RATING", "DRIVER").stream()
        .filter(item -> item.getTargetId().startsWith(raceId + ":"))
        .toList();

    Map<String, List<InteractionRecord>> grouped = ratings.stream()
        .collect(Collectors.groupingBy(this::driverKey));

    List<Map<String, Object>> leaderboard = grouped.entrySet().stream()
        .map(entry -> ratingRow(entry.getKey(), entry.getValue()))
        .sorted(Comparator.comparingDouble(row -> -((Number) row.get("averageScore")).doubleValue()))
        .toList();

    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("raceId", raceId);
    payload.put("totalVotes", ratings.size());
    payload.put("leaderboard", leaderboard);
    return payload;
  }

  @Transactional
  public Map<String, Object> submitDriverRating(String userId, String raceId, DriverRatingRequest request) {
    Map<String, Object> meta = new LinkedHashMap<>();
    meta.put("score", request.score());
    if (request.note() != null && !request.note().isBlank()) meta.put("note", request.note());
    interactionService.replace(
        userId,
        "DRIVER_RATING",
        new InteractionRequest("DRIVER", raceId + ":" + request.driverId(), request.driverName(), json.toJson(meta))
    );
    return driverRatings(raceId);
  }

  private List<JsonNode> liveText(String raceId) {
    return contentService.list("LIVE_TEXT", raceId, null).stream()
        .flatMap(item -> {
          List<JsonNode> nodes = new ArrayList<>();
          item.data().path("updates").forEach(nodes::add);
          return nodes.stream();
        })
        .toList();
  }

  private List<ContentDto> relatedContent(String kind, String raceId) {
    String needle = raceId.toLowerCase(Locale.ROOT);
    return contentService.list(kind, null, null).stream()
        .filter(item -> item.seriesId() != null && item.seriesId().equalsIgnoreCase(raceId)
            || item.tags().stream().anyMatch(tag -> tag.equalsIgnoreCase(raceId))
            || item.data().toString().toLowerCase(Locale.ROOT).contains(needle))
        .toList();
  }

  private Map<String, Object> ratingRow(String driverId, List<InteractionRecord> records) {
    DoubleSummaryStatistics stats = records.stream()
        .mapToDouble(this::score)
        .filter(value -> value > 0)
        .summaryStatistics();

    Map<String, Object> row = new LinkedHashMap<>();
    row.put("driverId", driverId);
    row.put("driverName", records.get(0).getLabel());
    row.put("averageScore", stats.getCount() == 0 ? 0 : Math.round(stats.getAverage() * 10.0) / 10.0);
    row.put("votes", stats.getCount());
    return row;
  }

  private double score(InteractionRecord record) {
    try {
      return objectMapper.readTree(record.getMeta()).path("score").asDouble(0);
    } catch (Exception exception) {
      return 0;
    }
  }

  private String driverKey(InteractionRecord record) {
    int index = record.getTargetId().indexOf(':');
    return index < 0 ? record.getTargetId() : record.getTargetId().substring(index + 1);
  }

  private String normalizeSeriesKey(String seriesId) {
    if (seriesId == null || seriesId.isBlank()) return null;
    return seriesId.toLowerCase(Locale.ROOT).replace("series-", "");
  }
}
