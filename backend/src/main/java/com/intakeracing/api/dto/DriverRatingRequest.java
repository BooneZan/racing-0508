package com.intakeracing.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record DriverRatingRequest(
    @NotBlank String driverId,
    @NotBlank String driverName,
    @Min(1) @Max(10) int score,
    String note
) {
}
