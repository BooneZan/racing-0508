package com.intakeracing.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.Duration;
import java.net.URI;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

@Service
public class ExternalF1Service {
  private static final String JOLPICA_BASE = "https://api.jolpi.ca/ergast/f1";
  private static final String OPENF1_BASE = "https://api.openf1.org/v1";
  private static final List<String> OPENF1_ENDPOINTS = List.of(
      "car_data",
      "championship_drivers",
      "championship_teams",
      "drivers",
      "intervals",
      "laps",
      "location",
      "meetings",
      "overtakes",
      "pit",
      "position",
      "race_control",
      "session_result",
      "sessions",
      "starting_grid",
      "stints",
      "team_radio",
      "weather"
  );

  private final RestClient restClient;

  public ExternalF1Service(RestClient.Builder builder) {
    SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
    requestFactory.setConnectTimeout(Duration.ofSeconds(4));
    requestFactory.setReadTimeout(Duration.ofSeconds(8));
    this.restClient = builder.requestFactory(requestFactory).build();
  }

  public Map<String, Object> providers() {
    Map<String, Object> jolpica = new LinkedHashMap<>();
    jolpica.put("name", "Jolpica-F1");
    jolpica.put("role", "Ergast 兼容数据：赛季、分站、结果、排位、圈速、进站、积分榜、车手、车队、赛道。适合历史库、赛历、结果和积分榜。");
    jolpica.put("baseUrl", JOLPICA_BASE);
    jolpica.put("free", true);
    jolpica.put("requiresKey", false);

    Map<String, Object> openF1 = new LinkedHashMap<>();
    openF1.put("name", "OpenF1");
    openF1.put("role", "2023 至今的 meeting/session、车手、圈速、位置、天气、Race Control、车队语音、进站和遥测数据。适合比赛期间按需查询和保存快照。");
    openF1.put("baseUrl", OPENF1_BASE);
    openF1.put("free", true);
    openF1.put("requiresKey", false);

    return Map.of(
        "strategy", "后台默认用 Jolpica-F1 管 F1 历史/赛历/官方结果/积分榜，用 OpenF1 管 2023 至今的准实时圈速、天气、Race Control、车队语音和遥测快照。MotoGP、WEC、NASCAR 等先维护资料库，后续再接各自官方或合作数据源。",
        "providers", List.of(jolpica, openF1)
    );
  }

  public JsonNode jolpicaRaces(String season) {
    return getJson(jolpicaUri("/" + season + "/races.json"));
  }

  public JsonNode jolpicaDrivers(String season) {
    return getJson(jolpicaUri("/" + season + "/drivers.json"));
  }

  public JsonNode jolpicaConstructors(String season) {
    return getJson(jolpicaUri("/" + season + "/constructors.json"));
  }

  public JsonNode jolpicaCircuits(String season) {
    return getJson(jolpicaUri("/" + season + "/circuits.json"));
  }

  public JsonNode jolpicaDriverStandings(String season) {
    return getJson(jolpicaUri("/" + season + "/driverStandings.json"));
  }

  public JsonNode jolpicaConstructorStandings(String season) {
    return getJson(jolpicaUri("/" + season + "/constructorStandings.json"));
  }

  public JsonNode jolpicaRaceResults(String season, String round) {
    return getJson(jolpicaUri("/" + season + "/" + round + "/results.json"));
  }

  public JsonNode jolpicaQualifying(String season, String round) {
    return getJson(jolpicaUri("/" + season + "/" + round + "/qualifying.json"));
  }

  public JsonNode jolpicaLaps(String season, String round) {
    return getJson(jolpicaUri("/" + season + "/" + round + "/laps.json"));
  }

  public JsonNode jolpicaPitStops(String season, String round) {
    return getJson(jolpicaUri("/" + season + "/" + round + "/pitstops.json"));
  }

  public JsonNode openF1(String endpoint, Map<String, String> params) {
    String normalized = endpoint.toLowerCase(Locale.ROOT);
    if (!OPENF1_ENDPOINTS.contains(normalized)) {
      throw new IllegalArgumentException("Unsupported OpenF1 endpoint: " + endpoint);
    }

    UriComponentsBuilder builder = UriComponentsBuilder.fromUriString(OPENF1_BASE + "/" + normalized);
    params.forEach((key, value) -> {
      if (value != null && !value.isBlank() && !"endpoint".equals(key)) {
        builder.queryParam(key, value);
      }
    });
    return getJson(builder.build().toUri());
  }

  private URI jolpicaUri(String path) {
    return URI.create(JOLPICA_BASE + path);
  }

  private JsonNode getJson(URI uri) {
    return restClient.get()
        .uri(uri)
        .retrieve()
        .body(JsonNode.class);
  }
}
