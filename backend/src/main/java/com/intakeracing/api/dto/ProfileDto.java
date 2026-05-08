package com.intakeracing.api.dto;

import java.time.Instant;
import java.util.List;

public record ProfileDto(
    String id,
    String name,
    String handle,
    String avatar,
    String bio,
    String team,
    String level,
    String bestLap,
    String focusEntityId,
    List<String> favoriteGames,
    List<String> rig,
    Instant updatedAt
) {
}
