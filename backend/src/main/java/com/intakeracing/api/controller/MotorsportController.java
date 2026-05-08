package com.intakeracing.api.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.dto.DriverRatingRequest;
import com.intakeracing.api.service.MotorsportService;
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
@RequestMapping("/api/motorsport")
public class MotorsportController {
  private final MotorsportService motorsportService;
  private final UserContext userContext;

  public MotorsportController(MotorsportService motorsportService, UserContext userContext) {
    this.motorsportService = motorsportService;
    this.userContext = userContext;
  }

  @GetMapping("/series")
  public List<ContentDto> series() {
    return motorsportService.series();
  }

  @GetMapping("/series/{seriesId}/news")
  public List<ContentDto> news(@PathVariable String seriesId) {
    return motorsportService.news(seriesId);
  }

  @GetMapping("/series/{seriesId}/articles")
  public List<ContentDto> articles(@PathVariable String seriesId, @RequestParam(required = false) String kind) {
    return motorsportService.articles(seriesId, kind);
  }

  @GetMapping("/series/{seriesId}/circuits")
  public List<ContentDto> circuits(@PathVariable String seriesId) {
    return motorsportService.circuits(seriesId);
  }

  @GetMapping("/series/{seriesId}/teams")
  public List<ContentDto> teams(@PathVariable String seriesId) {
    return motorsportService.teams(seriesId);
  }

  @GetMapping("/series/{seriesId}/drivers")
  public List<ContentDto> drivers(@PathVariable String seriesId) {
    return motorsportService.drivers(seriesId);
  }

  @GetMapping("/series/{seriesId}/schedule")
  public List<ContentDto> schedule(@PathVariable String seriesId, @RequestParam(required = false) Integer year) {
    return motorsportService.schedule(seriesId, year);
  }

  @GetMapping("/series/{seriesId}/standings")
  public List<ContentDto> standings(
      @PathVariable String seriesId,
      @RequestParam(defaultValue = "DRIVERS") String type,
      @RequestParam(required = false) Integer year
  ) {
    return motorsportService.standings(seriesId, type, year);
  }

  @GetMapping("/series/{seriesId}/media")
  public List<ContentDto> media(@PathVariable String seriesId, @RequestParam(required = false) String type) {
    return motorsportService.media(seriesId, type);
  }

  @GetMapping("/series/{seriesId}/results")
  public List<ContentDto> resultTables(@PathVariable String seriesId, @RequestParam(required = false) String kind) {
    return motorsportService.resultTables(seriesId, kind);
  }

  @GetMapping("/series/{seriesId}/live-data")
  public List<ContentDto> liveData(@PathVariable String seriesId, @RequestParam(required = false) String kind) {
    return motorsportService.liveData(seriesId, kind);
  }

  @GetMapping("/races/{raceId}/live")
  public Map<String, Object> live(@PathVariable String raceId) {
    return motorsportService.raceLive(raceId);
  }

  @GetMapping("/races/{raceId}/results")
  public JsonNode results(@PathVariable String raceId, @RequestParam(required = false) String session) {
    return motorsportService.raceResults(raceId, session);
  }

  @GetMapping("/races/{raceId}/telemetry")
  public JsonNode telemetry(@PathVariable String raceId) {
    return motorsportService.telemetry(raceId);
  }

  @GetMapping("/races/{raceId}/driver-ratings")
  public Map<String, Object> ratings(@PathVariable String raceId) {
    return motorsportService.driverRatings(raceId);
  }

  @PostMapping("/races/{raceId}/driver-ratings")
  public Map<String, Object> rateDriver(
      @RequestHeader(value = "X-User-Id", required = false) String userId,
      @PathVariable String raceId,
      @Valid @RequestBody DriverRatingRequest request
  ) {
    return motorsportService.submitDriverRating(userContext.resolve(userId), raceId, request);
  }
}
