package com.intakeracing.api.dto;

import java.time.Instant;

public record InteractionDto(
    String id,
    String userId,
    String action,
    String targetType,
    String targetId,
    String label,
    String meta,
    Instant createdAt
) {
}
