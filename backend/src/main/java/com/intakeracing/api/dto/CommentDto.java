package com.intakeracing.api.dto;

import java.time.Instant;

public record CommentDto(
    String id,
    String targetType,
    String targetId,
    String userId,
    String userName,
    String avatar,
    String role,
    String text,
    int likes,
    Instant createdAt
) {
}
