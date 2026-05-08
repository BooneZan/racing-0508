package com.intakeracing.api.dto;

import jakarta.validation.constraints.NotBlank;

public record InteractionRequest(
    @NotBlank String targetType,
    @NotBlank String targetId,
    String label,
    String meta
) {
}
