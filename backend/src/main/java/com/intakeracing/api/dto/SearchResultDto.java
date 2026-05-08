package com.intakeracing.api.dto;

public record SearchResultDto(
    String id,
    String type,
    String title,
    String subtitle,
    String route,
    double score
) {
}
