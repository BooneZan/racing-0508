package com.intakeracing.api.dto;

public record FeedbackUpdateRequest(
    String status,
    String officialReply
) {
}
