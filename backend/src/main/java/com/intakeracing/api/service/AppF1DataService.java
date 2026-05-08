package com.intakeracing.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.intakeracing.api.dto.ContentUpsertRequest;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;
import org.springframework.stereotype.Service;

@Service
public class AppF1DataService {
  private static final Duration OVERVIEW_TTL = Duration.ofSeconds(90);
  private static final Duration RESULTS_TTL = Duration.ofMinutes(10);
  private static final ZoneId APP_ZONE = ZoneId.of("Asia/Shanghai");
  private static final DateTimeFormatter LOCAL_FORMAT = DateTimeFormatter.ofPattern("M月d日 HH:mm").withZone(APP_ZONE);
  private static final List<String> SESSION_KEYS = List.of(
      "FirstPractice",
      "SecondPractice",
      "ThirdPractice",
      "SprintQualifying",
      "SprintShootout",
      "Sprint",
      "Qualifying",
      "Race"
  );
  private static final Map<String, String> SESSION_LABELS = Map.of(
      "FirstPractice", "一练",
      "SecondPractice", "二练",
      "ThirdPractice", "三练",
      "SprintQualifying", "冲刺排位",
      "SprintShootout", "冲刺排位",
      "Sprint", "冲刺赛",
      "Qualifying", "排位赛",
      "Race", "正赛"
  );

  private final ExternalF1Service externalF1Service;
  private final ContentService contentService;
  private final ObjectMapper objectMapper;
  private final Map<String, CacheEntry<Map<String, Object>>> overviewCache = new ConcurrentHashMap<>();
  private final Map<String, CacheEntry<Map<String, Object>>> resultsCache = new ConcurrentHashMap<>();

  public AppF1DataService(ExternalF1Service externalF1Service, ContentService contentService, ObjectMapper objectMapper) {
    this.externalF1Service = externalF1Service;
    this.contentService = contentService;
    this.objectMapper = objectMapper;
  }

  public Map<String, Object> overview(String requestedSeason) {
    String season = normalizeSeason(requestedSeason);
    CacheEntry<Map<String, Object>> cached = overviewCache.get(season);
    if (cached != null && cached.isFresh()) return cached.value();

    JsonNode racesPayload = safeJson(() -> externalF1Service.jolpicaRaces(season));
    JsonNode driverStandingsPayload = safeJson(() -> externalF1Service.jolpicaDriverStandings(season));
    JsonNode constructorStandingsPayload = safeJson(() -> externalF1Service.jolpicaConstructorStandings(season));
    JsonNode openDriversPayload = safeJson(() -> externalF1Service.openF1("drivers", Map.of("session_key", "latest")));
    JsonNode latestSessionPayload = safeJson(() -> externalF1Service.openF1("sessions", Map.of("session_key", "latest")));

    Instant now = Instant.now();
    List<Map<String, Object>> races = mapRaces(racesPayload, now);
    String resolvedSeason = text(racesPayload.at("/MRData/RaceTable/season"), season);
    Optional<Map<String, Object>> currentRace = races.stream().filter(race -> "LIVE".equals(race.get("status"))).findFirst();
    Optional<Map<String, Object>> nextRace = races.stream()
        .filter(race -> "UPCOMING".equals(race.get("status")))
        .min(Comparator.comparingLong(race -> ((Number) race.getOrDefault("startEpoch", Long.MAX_VALUE)).longValue()));
    Optional<Map<String, Object>> latestCompletedRace = races.stream()
        .filter(race -> "FINISHED".equals(race.get("status")))
        .max(Comparator.comparingInt(race -> number(race.get("round"), 0)));

    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("season", resolvedSeason);
    payload.put("generatedAt", now.toString());
    payload.put("sources", List.of("Jolpica-F1", "OpenF1", "Motorsport.com RSS"));
    payload.put("sourceNote", "赛历、结果和积分来自 Jolpica-F1；准实时 session、车手头像、天气、Race Control 和遥测快照来自 OpenF1。免费 OpenF1 实时高频数据存在延迟或历史限制。");
    payload.put("races", races);
    payload.put("currentRace", currentRace.orElse(null));
    payload.put("nextRace", nextRace.orElse(null));
    payload.put("latestCompletedRace", latestCompletedRace.orElse(null));
    payload.put("driverStandings", mapDriverStandings(driverStandingsPayload, openDriversPayload));
    payload.put("constructorStandings", mapConstructorStandings(constructorStandingsPayload));
    payload.put("latestSession", firstObject(latestSessionPayload));
    payload.put("live", liveSnapshot(latestSessionPayload));

    latestCompletedRace.ifPresent(race -> {
      String round = String.valueOf(race.get("round"));
      payload.put("latestResults", raceResults(resolvedSeason, round));
    });

    overviewCache.put(season, new CacheEntry<>(Instant.now().plus(OVERVIEW_TTL), payload));
    return payload;
  }

  public Map<String, Object> raceResults(String requestedSeason, String round) {
    String season = normalizeSeason(requestedSeason);
    String cacheKey = season + ":" + round;
    CacheEntry<Map<String, Object>> cached = resultsCache.get(cacheKey);
    if (cached != null && cached.isFresh()) return cached.value();

    JsonNode resultsPayload = safeJson(() -> externalF1Service.jolpicaRaceResults(season, round));
    JsonNode qualifyingPayload = safeJson(() -> externalF1Service.jolpicaQualifying(season, round));
    JsonNode pitStopsPayload = safeJson(() -> externalF1Service.jolpicaPitStops(season, round));

    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("season", text(resultsPayload.at("/MRData/RaceTable/season"), season));
    payload.put("round", round);
    payload.put("race", mapRaceHeader(resultsPayload.at("/MRData/RaceTable/Races/0")));
    payload.put("raceRows", mapRaceResultRows(resultsPayload.at("/MRData/RaceTable/Races/0/Results")));
    payload.put("qualifyingRows", mapQualifyingRows(qualifyingPayload.at("/MRData/RaceTable/Races/0/QualifyingResults")));
    payload.put("pitStopRows", asObjects(pitStopsPayload.at("/MRData/RaceTable/Races/0/PitStops"), 120));
    payload.put("source", "Jolpica-F1");
    payload.put("updatedAt", Instant.now().toString());
    resultsCache.put(cacheKey, new CacheEntry<>(Instant.now().plus(RESULTS_TTL), payload));
    return payload;
  }

  public Map<String, Object> syncCurrentSeason(String requestedSeason) {
    Map<String, Object> overview = overview(requestedSeason);
    String season = String.valueOf(overview.get("season"));
    int imported = 0;

    for (Map<String, Object> race : castList(overview.get("races"))) {
      String id = "f1-" + season + "-race-" + race.get("round");
      contentService.upsert(new ContentUpsertRequest(
          id,
          "RACE",
          String.valueOf(race.get("name")),
          race.get("circuit") + " / " + race.get("localTime"),
          "由 Jolpica-F1 同步的 F1 当前赛季分站，前台赛程、比赛日和赛事详情使用这份资料。",
          "Grand Prix",
          "Jolpica-F1",
          String.valueOf(race.get("status")),
          "f1",
          null,
          List.of("F1", season, String.valueOf(race.get("country"))),
          objectMapper.valueToTree(race),
          number(race.get("round"), imported + 1)
      ));
      imported++;
    }

    imported += upsertStanding("drivers", season, overview.get("driverStandings"));
    imported += upsertStanding("teams", season, overview.get("constructorStandings"));

    Map<String, Object> result = new LinkedHashMap<>();
    result.put("season", season);
    result.put("imported", imported);
    result.put("message", "F1 当前赛季赛历、积分榜已同步到本地内容库");
    result.put("syncedAt", Instant.now().toString());
    return result;
  }

  private int upsertStanding(String tableType, String season, Object rows) {
    contentService.upsert(new ContentUpsertRequest(
        "f1-" + season + "-standing-" + tableType,
        "STANDING",
        "F1 " + season + ("drivers".equals(tableType) ? " 车手积分榜" : " 车队积分榜"),
        "Jolpica-F1 当前积分榜",
        "由 Jolpica-F1 同步的当前赛季积分榜，前台积分页优先读取实时接口，本地库保留快照。",
        "drivers".equals(tableType) ? "DRIVERS" : "TEAMS",
        "Jolpica-F1",
        "published",
        "f1",
        null,
        List.of("F1", season, "Standings"),
        objectMapper.valueToTree(Map.of("season", season, "tableType", tableType, "rows", rows)),
        "drivers".equals(tableType) ? 1 : 2
    ));
    return 1;
  }

  private Map<String, Object> liveSnapshot(JsonNode latestSessionPayload) {
    Map<String, Object> payload = new LinkedHashMap<>();
    JsonNode latest = latestSessionPayload.isArray() && latestSessionPayload.size() > 0 ? latestSessionPayload.get(0) : objectMapper.createObjectNode();
    String sessionKey = text(latest.path("session_key"), "latest");
    payload.put("sessionKey", sessionKey);
    payload.put("session", objectMapper.convertValue(latest, Object.class));
    payload.put("drivers", asObjects(safeJson(() -> externalF1Service.openF1("drivers", Map.of("session_key", sessionKey))), 30));
    payload.put("weather", asObjects(safeJson(() -> externalF1Service.openF1("weather", Map.of("session_key", sessionKey))), 8));
    payload.put("raceControl", asObjects(safeJson(() -> externalF1Service.openF1("race_control", Map.of("session_key", sessionKey))), 20));
    payload.put("laps", asObjects(safeJson(() -> externalF1Service.openF1("laps", Map.of("session_key", sessionKey))), 30));
    payload.put("note", "这里展示 OpenF1 免费可用的 latest session 快照；比赛进行中可作为准实时入口，非比赛时间显示最近一场历史 session。");
    return payload;
  }

  private List<Map<String, Object>> mapRaces(JsonNode payload, Instant now) {
    List<Map<String, Object>> races = new ArrayList<>();
    JsonNode rows = payload.at("/MRData/RaceTable/Races");
    if (!rows.isArray()) return races;

    for (JsonNode race : rows) {
      List<Map<String, Object>> sessions = mapSessions(race, now);
      Optional<Map<String, Object>> liveSession = sessions.stream().filter(session -> "LIVE".equals(session.get("status"))).findFirst();
      Optional<Map<String, Object>> nextSession = sessions.stream().filter(session -> "UPCOMING".equals(session.get("status"))).findFirst();
      Map<String, Object> raceSession = sessions.stream()
          .filter(session -> "Race".equals(session.get("code")))
          .findFirst()
          .orElse(sessions.isEmpty() ? Map.of() : sessions.get(sessions.size() - 1));

      Instant raceStart = epochToInstant(raceSession.get("startEpoch"));
      String status = liveSession.isPresent()
          ? "LIVE"
          : raceStart != null && now.isAfter(raceStart.plus(Duration.ofHours(4))) ? "FINISHED" : "UPCOMING";

      JsonNode circuit = race.path("Circuit");
      Map<String, Object> mapped = new LinkedHashMap<>();
      mapped.put("id", "f1-" + text(race.path("season"), "current") + "-" + text(race.path("round"), ""));
      mapped.put("seriesId", "f1");
      mapped.put("season", text(race.path("season"), ""));
      mapped.put("round", text(race.path("round"), ""));
      mapped.put("name", text(race.path("raceName"), "Grand Prix"));
      mapped.put("circuit", text(circuit.path("circuitName"), ""));
      mapped.put("circuitId", text(circuit.path("circuitId"), ""));
      mapped.put("locality", text(circuit.at("/Location/locality"), ""));
      mapped.put("country", text(circuit.at("/Location/country"), ""));
      mapped.put("date", text(race.path("date"), ""));
      mapped.put("time", text(race.path("time"), ""));
      mapped.put("localTime", raceStart == null ? "" : LOCAL_FORMAT.format(raceStart));
      mapped.put("startEpoch", raceStart == null ? Long.MAX_VALUE : raceStart.toEpochMilli());
      mapped.put("countdown", countdown(raceStart, now));
      mapped.put("status", status);
      mapped.put("sessions", sessions);
      mapped.put("currentSession", liveSession.orElse(null));
      mapped.put("nextSession", liveSession.orElse(nextSession.orElse(null)));
      mapped.put("url", text(race.path("url"), ""));
      races.add(mapped);
    }

    return races;
  }

  private List<Map<String, Object>> mapSessions(JsonNode race, Instant now) {
    List<Map<String, Object>> sessions = new ArrayList<>();
    for (String key : SESSION_KEYS) {
      JsonNode sessionNode = "Race".equals(key) ? race : race.path(key);
      if (sessionNode.isMissingNode() || sessionNode.isNull() || text(sessionNode.path("date"), "").isBlank()) continue;
      Instant start = parseInstant(text(sessionNode.path("date"), ""), text(sessionNode.path("time"), ""));
      Map<String, Object> session = new LinkedHashMap<>();
      session.put("id", key);
      session.put("code", key);
      session.put("name", SESSION_LABELS.getOrDefault(key, key));
      session.put("date", text(sessionNode.path("date"), ""));
      session.put("time", text(sessionNode.path("time"), ""));
      session.put("localTime", start == null ? "" : LOCAL_FORMAT.format(start));
      session.put("startEpoch", start == null ? Long.MAX_VALUE : start.toEpochMilli());
      session.put("status", sessionStatus(key, start, now));
      sessions.add(session);
    }
    sessions.sort(Comparator.comparingLong(session -> ((Number) session.getOrDefault("startEpoch", Long.MAX_VALUE)).longValue()));
    return sessions;
  }

  private List<Map<String, Object>> mapDriverStandings(JsonNode payload, JsonNode openDriversPayload) {
    Map<String, Map<String, Object>> openDriverByName = new LinkedHashMap<>();
    if (openDriversPayload.isArray()) {
      for (JsonNode driver : openDriversPayload) {
        openDriverByName.put(text(driver.path("full_name"), "").toLowerCase(Locale.ROOT), objectMapper.convertValue(driver, Map.class));
      }
    }

    List<Map<String, Object>> rows = new ArrayList<>();
    JsonNode standings = payload.at("/MRData/StandingsTable/StandingsLists/0/DriverStandings");
    if (!standings.isArray()) return rows;
    for (JsonNode row : standings) {
      JsonNode driver = row.path("Driver");
      JsonNode constructor = row.path("Constructors").isArray() && row.path("Constructors").size() > 0
          ? row.path("Constructors").get(0)
          : objectMapper.createObjectNode();
      String fullName = (text(driver.path("givenName"), "") + " " + text(driver.path("familyName"), "")).trim();
      Map<String, Object> open = openDriverByName.getOrDefault(fullName.toLowerCase(Locale.ROOT), Map.of());
      Map<String, Object> mapped = new LinkedHashMap<>();
      mapped.put("position", number(text(row.path("position"), "0"), 0));
      mapped.put("driver", fullName);
      mapped.put("driverId", text(driver.path("driverId"), ""));
      mapped.put("number", text(driver.path("permanentNumber"), text(open.get("driver_number"), "")));
      mapped.put("nationality", text(driver.path("nationality"), ""));
      mapped.put("team", text(constructor.path("name"), text(open.get("team_name"), "")));
      mapped.put("points", number(text(row.path("points"), "0"), 0));
      mapped.put("wins", number(text(row.path("wins"), "0"), 0));
      mapped.put("trend", "steady");
      mapped.put("headshot", text(open.get("headshot_url"), ""));
      mapped.put("teamColor", text(open.get("team_colour"), ""));
      rows.add(mapped);
    }
    return rows;
  }

  private List<Map<String, Object>> mapConstructorStandings(JsonNode payload) {
    List<Map<String, Object>> rows = new ArrayList<>();
    JsonNode standings = payload.at("/MRData/StandingsTable/StandingsLists/0/ConstructorStandings");
    if (!standings.isArray()) return rows;
    for (JsonNode row : standings) {
      JsonNode team = row.path("Constructor");
      Map<String, Object> mapped = new LinkedHashMap<>();
      mapped.put("position", number(text(row.path("position"), "0"), 0));
      mapped.put("team", text(team.path("name"), ""));
      mapped.put("constructorId", text(team.path("constructorId"), ""));
      mapped.put("nationality", text(team.path("nationality"), ""));
      mapped.put("points", number(text(row.path("points"), "0"), 0));
      mapped.put("wins", number(text(row.path("wins"), "0"), 0));
      rows.add(mapped);
    }
    return rows;
  }

  private Map<String, Object> mapRaceHeader(JsonNode race) {
    if (race == null || race.isMissingNode()) return Map.of();
    Map<String, Object> mapped = new LinkedHashMap<>();
    mapped.put("season", text(race.path("season"), ""));
    mapped.put("round", text(race.path("round"), ""));
    mapped.put("name", text(race.path("raceName"), ""));
    mapped.put("circuit", text(race.at("/Circuit/circuitName"), ""));
    mapped.put("country", text(race.at("/Circuit/Location/country"), ""));
    mapped.put("date", text(race.path("date"), ""));
    return mapped;
  }

  private List<Map<String, Object>> mapRaceResultRows(JsonNode rowsNode) {
    List<Map<String, Object>> rows = new ArrayList<>();
    if (!rowsNode.isArray()) return rows;
    for (JsonNode row : rowsNode) {
      JsonNode driver = row.path("Driver");
      JsonNode constructor = row.path("Constructor");
      Map<String, Object> mapped = new LinkedHashMap<>();
      mapped.put("pos", text(row.path("positionText"), text(row.path("position"), "")));
      mapped.put("driver", (text(driver.path("givenName"), "") + " " + text(driver.path("familyName"), "")).trim());
      mapped.put("team", text(constructor.path("name"), ""));
      mapped.put("laps", text(row.path("laps"), ""));
      mapped.put("time", text(row.at("/Time/time"), text(row.path("status"), "")));
      mapped.put("avg", text(row.at("/FastestLap/AverageSpeed/speed"), "-"));
      mapped.put("stops", "-");
      mapped.put("points", text(row.path("points"), "0"));
      mapped.put("chassis", text(constructor.path("name"), ""));
      mapped.put("engine", "-");
      mapped.put("reason", text(row.path("status"), ""));
      rows.add(mapped);
    }
    return rows;
  }

  private List<Map<String, Object>> mapQualifyingRows(JsonNode rowsNode) {
    List<Map<String, Object>> rows = new ArrayList<>();
    if (!rowsNode.isArray()) return rows;
    for (JsonNode row : rowsNode) {
      JsonNode driver = row.path("Driver");
      JsonNode constructor = row.path("Constructor");
      Map<String, Object> mapped = new LinkedHashMap<>();
      mapped.put("pos", text(row.path("position"), ""));
      mapped.put("driver", (text(driver.path("givenName"), "") + " " + text(driver.path("familyName"), "")).trim());
      mapped.put("team", text(constructor.path("name"), ""));
      mapped.put("q1", text(row.path("Q1"), "-"));
      mapped.put("q2", text(row.path("Q2"), "-"));
      mapped.put("q3", text(row.path("Q3"), "-"));
      rows.add(mapped);
    }
    return rows;
  }

  private String sessionStatus(String key, Instant start, Instant now) {
    if (start == null) return "UPCOMING";
    Duration duration = "Race".equals(key) ? Duration.ofHours(4) : Duration.ofHours(2);
    if (now.isBefore(start)) return "UPCOMING";
    if (now.isBefore(start.plus(duration))) return "LIVE";
    return "FINISHED";
  }

  private Instant parseInstant(String date, String time) {
    if (date == null || date.isBlank()) return null;
    try {
      if (time != null && !time.isBlank()) return OffsetDateTime.parse(date + "T" + time).toInstant();
      return LocalDate.parse(date).atStartOfDay(APP_ZONE).toInstant();
    } catch (Exception exception) {
      return null;
    }
  }

  private String countdown(Instant start, Instant now) {
    if (start == null) return "";
    Duration duration = Duration.between(now, start);
    if (duration.isNegative()) return "已结束";
    long days = duration.toDays();
    long hours = duration.minusDays(days).toHours();
    if (days > 0) return days + "天" + hours + "小时";
    long minutes = duration.minusHours(hours).toMinutes();
    return hours + "小时" + minutes + "分钟";
  }

  private Instant epochToInstant(Object value) {
    if (!(value instanceof Number number) || number.longValue() == Long.MAX_VALUE) return null;
    return Instant.ofEpochMilli(number.longValue());
  }

  private JsonNode safeJson(Supplier<JsonNode> supplier) {
    try {
      JsonNode value = supplier.get();
      return value == null ? objectMapper.createObjectNode() : value;
    } catch (Exception exception) {
      return objectMapper.createObjectNode();
    }
  }

  private Object firstObject(JsonNode node) {
    if (node != null && node.isArray() && node.size() > 0) return objectMapper.convertValue(node.get(0), Object.class);
    return null;
  }

  private List<Object> asObjects(JsonNode node, int limit) {
    if (node == null || !node.isArray()) return List.of();
    List<Object> rows = new ArrayList<>();
    for (JsonNode item : node) {
      if (rows.size() >= limit) break;
      rows.add(objectMapper.convertValue(item, Object.class));
    }
    return rows;
  }

  @SuppressWarnings("unchecked")
  private List<Map<String, Object>> castList(Object value) {
    if (!(value instanceof List<?> list)) return List.of();
    return list.stream()
        .filter(Map.class::isInstance)
        .map(item -> (Map<String, Object>) item)
        .toList();
  }

  private String normalizeSeason(String season) {
    if (season == null || season.isBlank()) return "current";
    return season.trim();
  }

  private String text(JsonNode node, String fallback) {
    if (node == null || node.isMissingNode() || node.isNull()) return fallback;
    String value = node.asText();
    return value == null || value.isBlank() ? fallback : value;
  }

  private String text(Object value, String fallback) {
    if (value == null) return fallback;
    String result = String.valueOf(value);
    return result.isBlank() ? fallback : result;
  }

  private int number(Object value, int fallback) {
    if (value instanceof Number number) return number.intValue();
    if (value == null) return fallback;
    try {
      return (int) Math.round(Double.parseDouble(String.valueOf(value)));
    } catch (NumberFormatException exception) {
      return fallback;
    }
  }

  private record CacheEntry<T>(Instant expiresAt, T value) {
    boolean isFresh() {
      return Instant.now().isBefore(expiresAt);
    }
  }
}
