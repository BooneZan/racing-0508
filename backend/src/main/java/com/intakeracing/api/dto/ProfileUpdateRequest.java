package com.intakeracing.api.dto;

import java.util.List;

public record ProfileUpdateRequest(
    String name,
    String handle,
    String avatar,
    String bio,
    String team,
    String level,
    String bestLap,
    String focusEntityId,
    List<String> favoriteGames,
    List<String> rig
) {
}
