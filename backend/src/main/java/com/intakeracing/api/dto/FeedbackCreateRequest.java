package com.intakeracing.api.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record FeedbackCreateRequest(
    @NotBlank String title,
    @NotBlank String detail,
    @NotBlank String category,
    @NotBlank String module,
    List<String> tags
) {
}
