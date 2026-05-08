package com.intakeracing.api.dto;

import jakarta.validation.constraints.NotBlank;

public record CommentCreateRequest(
    @NotBlank String targetType,
    @NotBlank String targetId,
    @NotBlank String text,
    String role
) {
}
