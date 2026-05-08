package com.intakeracing.api.controller;

import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.dto.ContentUpsertRequest;
import com.intakeracing.api.service.ContentService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ContentController {
  private final ContentService contentService;

  public ContentController(ContentService contentService) {
    this.contentService = contentService;
  }

  @GetMapping("/content")
  public List<ContentDto> listContent(
      @RequestParam(required = false) String kind,
      @RequestParam(required = false) String seriesId,
      @RequestParam(required = false) String status
  ) {
    return contentService.list(kind, seriesId, status);
  }

  @GetMapping("/content/{id}")
  public ContentDto getContent(@PathVariable String id) {
    return contentService.get(id);
  }

  @PostMapping("/content")
  public ContentDto createContent(@Valid @RequestBody ContentUpsertRequest request) {
    return contentService.create(request);
  }

  @PutMapping("/content/{id}")
  public ContentDto updateContent(@PathVariable String id, @Valid @RequestBody ContentUpsertRequest request) {
    return contentService.update(id, request);
  }

  @DeleteMapping("/content/{id}")
  public void deleteContent(@PathVariable String id) {
    contentService.delete(id);
  }

  @GetMapping("/news")
  public List<ContentDto> news(@RequestParam(required = false) String seriesId) {
    return contentService.list("NEWS", seriesId, null);
  }

  @GetMapping("/news/{id}")
  public ContentDto newsDetail(@PathVariable String id) {
    return contentService.get(id);
  }

  @GetMapping("/race-series")
  public List<ContentDto> raceSeries() {
    return contentService.list("SERIES", null, null);
  }

  @GetMapping("/races")
  public List<ContentDto> races(@RequestParam(required = false) String seriesId, @RequestParam(required = false) String status) {
    return contentService.list("RACE", seriesId, status);
  }

  @GetMapping("/races/{id}")
  public ContentDto raceDetail(@PathVariable String id) {
    return contentService.get(id);
  }

  @GetMapping("/focus/entities")
  public List<ContentDto> focusEntities(@RequestParam(required = false) String seriesId) {
    return contentService.list("ENTITY", seriesId, null);
  }

}
