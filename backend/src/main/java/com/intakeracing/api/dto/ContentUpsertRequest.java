package com.intakeracing.api.dto;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record ContentUpsertRequest(
    String id,
    @NotBlank String kind,
    @NotBlank String title,
    String subtitle,
    String body,
    String category,
    String source,
    String status,
    String seriesId,
    String imageUrl,
    List<String> tags,
    JsonNode data,
    Integer sortOrder
) {
}
