package com.intakeracing.api.controller;

import com.intakeracing.api.dto.SearchResultDto;
import com.intakeracing.api.service.ContentService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/search")
public class SearchController {
  private final ContentService contentService;

  public SearchController(ContentService contentService) {
    this.contentService = contentService;
  }

  @GetMapping
  public List<SearchResultDto> search(@RequestParam String q) {
    return contentService.search(q).stream()
        .map(item -> new SearchResultDto(
            item.id(),
            item.kind(),
            item.title(),
            item.subtitle(),
            routeFor(item.kind(), item.id()),
            score(item, q)
        ))
        .toList();
  }

  private String routeFor(String kind, String id) {
    return switch (kind) {
      case "NEWS" -> "/news/" + id;
      case "RACE" -> "/races/" + id;
      case "ENTITY" -> "/focus/entities/" + id;
      case "EQUIPMENT" -> "/sim/equipment/" + id;
      case "GAME" -> "/sim/games/" + id;
      case "POST" -> "/community/posts/" + id;
      default -> "/content/" + id;
    };
  }

  private double score(com.intakeracing.api.dto.ContentDto item, String query) {
    if (item.title() != null && item.title().toLowerCase().contains(query.toLowerCase())) return 1.0;
    return 0.65;
  }
}
