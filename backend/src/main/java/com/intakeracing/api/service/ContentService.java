package com.intakeracing.api.service;

import com.intakeracing.api.domain.ContentRecord;
import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.dto.ContentUpsertRequest;
import com.intakeracing.api.repository.ContentRepository;
import jakarta.persistence.EntityNotFoundException;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContentService {
  private final ContentRepository repository;
  private final DtoMapper mapper;
  private final JsonSupport json;

  public ContentService(ContentRepository repository, DtoMapper mapper, JsonSupport json) {
    this.repository = repository;
    this.mapper = mapper;
    this.json = json;
  }

  public List<ContentDto> list(String kind, String seriesId, String status) {
    List<ContentRecord> records;
    if (kind == null || kind.isBlank()) {
      records = repository.findAll();
    } else if (seriesId != null && !seriesId.isBlank()) {
      records = repository.findByKindAndSeriesIdOrderBySortOrderAscCreatedAtDesc(kind.toUpperCase(Locale.ROOT), seriesId);
    } else if (status != null && !status.isBlank()) {
      records = repository.findByKindAndStatusOrderBySortOrderAscCreatedAtDesc(kind.toUpperCase(Locale.ROOT), status);
    } else {
      records = repository.findByKindOrderBySortOrderAscCreatedAtDesc(kind.toUpperCase(Locale.ROOT));
    }
    return records.stream().map(mapper::content).toList();
  }

  public ContentDto get(String id) {
    return mapper.content(getRecord(id));
  }

  public ContentRecord getRecord(String id) {
    return repository.findById(id).orElseThrow(() -> new EntityNotFoundException("Content not found: " + id));
  }

  @Transactional
  public ContentDto create(ContentUpsertRequest request) {
    String id = request.id() == null || request.id().isBlank()
        ? slug(request.kind()) + "-" + UUID.randomUUID()
        : request.id();
    if (repository.existsById(id)) throw new IllegalArgumentException("Content id already exists: " + id);
    ContentRecord record = new ContentRecord(id, request.kind().toUpperCase(Locale.ROOT), request.title());
    apply(record, request);
    record.setCreatedAt(Instant.now());
    record.setUpdatedAt(record.getCreatedAt());
    return mapper.content(repository.save(record));
  }

  @Transactional
  public ContentDto update(String id, ContentUpsertRequest request) {
    ContentRecord record = getRecord(id);
    apply(record, request);
    record.setUpdatedAt(Instant.now());
    return mapper.content(repository.save(record));
  }

  @Transactional
  public ContentDto upsert(ContentUpsertRequest request) {
    String id = request.id() == null || request.id().isBlank()
        ? slug(request.kind()) + "-" + UUID.randomUUID()
        : request.id();
    ContentRecord record = repository.findById(id)
        .orElseGet(() -> {
          ContentRecord created = new ContentRecord(id, request.kind().toUpperCase(Locale.ROOT), request.title());
          created.setCreatedAt(Instant.now());
          return created;
        });
    apply(record, request);
    record.setUpdatedAt(Instant.now());
    return mapper.content(repository.save(record));
  }

  @Transactional
  public void delete(String id) {
    repository.deleteById(id);
  }

  public List<ContentDto> search(String query) {
    String normalized = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
    if (normalized.isBlank()) return repository.findAll().stream().limit(20).map(mapper::content).toList();
    return repository.findAll().stream()
        .filter(record -> haystack(record).contains(normalized))
        .sorted((left, right) -> Integer.compare(right.getSortOrder(), left.getSortOrder()))
        .limit(30)
        .map(mapper::content)
        .toList();
  }

  private void apply(ContentRecord record, ContentUpsertRequest request) {
    record.setKind(request.kind().toUpperCase(Locale.ROOT));
    record.setTitle(request.title());
    record.setSubtitle(request.subtitle());
    record.setBody(request.body());
    record.setCategory(request.category());
    record.setSource(request.source());
    record.setStatus(request.status());
    record.setSeriesId(request.seriesId());
    record.setImageUrl(request.imageUrl());
    record.setTags(json.joinTags(request.tags()));
    record.setDataJson(json.toJson(request.data()));
    record.setSortOrder(request.sortOrder() == null ? record.getSortOrder() : request.sortOrder());
  }

  private String haystack(ContentRecord record) {
    return String.join(" ",
        nullToBlank(record.getKind()),
        nullToBlank(record.getTitle()),
        nullToBlank(record.getSubtitle()),
        nullToBlank(record.getBody()),
        nullToBlank(record.getCategory()),
        nullToBlank(record.getSource()),
        nullToBlank(record.getSeriesId()),
        nullToBlank(record.getTags()),
        nullToBlank(record.getDataJson())
    ).toLowerCase(Locale.ROOT);
  }

  private String nullToBlank(String value) {
    return value == null ? "" : value;
  }

  private String slug(String value) {
    return value == null ? "content" : value.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-");
  }
}
