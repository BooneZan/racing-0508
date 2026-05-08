package com.intakeracing.api.service;

import com.intakeracing.api.domain.UserProfileRecord;
import com.intakeracing.api.dto.ProfileDto;
import com.intakeracing.api.dto.ProfileUpdateRequest;
import com.intakeracing.api.repository.UserProfileRepository;
import java.time.Instant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {
  private final UserProfileRepository repository;
  private final DtoMapper mapper;
  private final JsonSupport json;

  public ProfileService(UserProfileRepository repository, DtoMapper mapper, JsonSupport json) {
    this.repository = repository;
    this.mapper = mapper;
    this.json = json;
  }

  public ProfileDto get(String userId) {
    return mapper.profile(repository.findById(userId).orElseThrow());
  }

  @Transactional
  public ProfileDto update(String userId, ProfileUpdateRequest request) {
    UserProfileRecord record = repository.findById(userId).orElseGet(() -> new UserProfileRecord(userId));
    if (request.name() != null) record.setName(request.name());
    if (request.handle() != null) record.setHandle(request.handle());
    if (request.avatar() != null) record.setAvatar(request.avatar());
    if (request.bio() != null) record.setBio(request.bio());
    if (request.team() != null) record.setTeam(request.team());
    if (request.level() != null) record.setLevel(request.level());
    if (request.bestLap() != null) record.setBestLap(request.bestLap());
    if (request.focusEntityId() != null) record.setFocusEntityId(request.focusEntityId());
    if (request.favoriteGames() != null) record.setFavoriteGamesJson(json.toJson(request.favoriteGames()));
    if (request.rig() != null) record.setRigJson(json.toJson(request.rig()));
    record.setUpdatedAt(Instant.now());
    return mapper.profile(repository.save(record));
  }

  @Transactional
  public ProfileDto setFocus(String userId, String focusEntityId) {
    UserProfileRecord record = repository.findById(userId).orElseThrow();
    record.setFocusEntityId(focusEntityId);
    record.setUpdatedAt(Instant.now());
    return mapper.profile(repository.save(record));
  }
}
