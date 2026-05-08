package com.intakeracing.api.dto;

import java.time.Instant;

public record NotificationDto(
    String id,
    String userId,
    String title,
    String message,
    String type,
    boolean read,
    Instant createdAt
) {
}
