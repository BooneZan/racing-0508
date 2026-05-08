package com.intakeracing.api.controller;

import com.intakeracing.api.service.AppF1DataService;
import com.intakeracing.api.service.LatestNewsService;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/app")
public class AppDataController {
  private final AppF1DataService appF1DataService;
  private final LatestNewsService latestNewsService;

  public AppDataController(AppF1DataService appF1DataService, LatestNewsService latestNewsService) {
    this.appF1DataService = appF1DataService;
    this.latestNewsService = latestNewsService;
  }

  @GetMapping("/f1/overview")
  public Map<String, Object> f1Overview(@RequestParam(defaultValue = "current") String season) {
    return appF1DataService.overview(season);
  }

  @GetMapping("/f1/results")
  public Map<String, Object> f1Results(
      @RequestParam(defaultValue = "current") String season,
      @RequestParam String round
  ) {
    return appF1DataService.raceResults(season, round);
  }

  @GetMapping("/news/latest")
  public List<Map<String, Object>> latestNews(
      @RequestParam(defaultValue = "f1") String feed,
      @RequestParam(defaultValue = "12") int limit
  ) {
    return latestNewsService.latest(feed, limit);
  }

  @PostMapping("/admin/sync/f1/current")
  public Map<String, Object> syncCurrentF1(@RequestParam(defaultValue = "current") String season) {
    return appF1DataService.syncCurrentSeason(season);
  }

  @PostMapping("/admin/sync/news/latest")
  public Map<String, Object> syncLatestNews(@RequestParam(defaultValue = "20") int limit) {
    return latestNewsService.syncLatestNews(limit);
  }
}
