package com.intakeracing.api.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record EquipmentCorrectionRequest(
    @NotBlank String title,
    @NotBlank String detail,
    String field,
    List<String> tags
) {
}
