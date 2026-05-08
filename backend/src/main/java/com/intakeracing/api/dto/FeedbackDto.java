package com.intakeracing.api.dto;

import java.time.Instant;
import java.util.List;

public record FeedbackDto(
    String id,
    String title,
    String detail,
    String category,
    String module,
    String status,
    int votes,
    int comments,
    String author,
    List<String> tags,
    String officialReply,
    Instant createdAt,
    Instant updatedAt
) {
}
