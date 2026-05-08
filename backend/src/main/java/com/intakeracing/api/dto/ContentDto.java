package com.intakeracing.api.dto;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.Instant;
import java.util.List;

public record ContentDto(
    String id,
    String kind,
    String title,
    String subtitle,
    String body,
    String category,
    String source,
    String status,
    String seriesId,
    String imageUrl,
    List<String> tags,
    JsonNode data,
    int sortOrder,
    Instant createdAt,
    Instant updatedAt
) {
}
