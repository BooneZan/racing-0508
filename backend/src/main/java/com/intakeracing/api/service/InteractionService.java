package com.intakeracing.api.service;

import com.intakeracing.api.domain.InteractionRecord;
import com.intakeracing.api.dto.InteractionDto;
import com.intakeracing.api.dto.InteractionRequest;
import com.intakeracing.api.repository.InteractionRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InteractionService {
  private final InteractionRepository repository;
  private final DtoMapper mapper;

  public InteractionService(InteractionRepository repository, DtoMapper mapper) {
    this.repository = repository;
    this.mapper = mapper;
  }

  public List<InteractionDto> list(String userId, String action, String targetType) {
    if (targetType != null && !targetType.isBlank()) {
      return repository.findByUserIdAndActionAndTargetTypeOrderByCreatedAtDesc(userId, action, targetType).stream().map(mapper::interaction).toList();
    }
    return repository.findByUserIdAndActionOrderByCreatedAtDesc(userId, action).stream().map(mapper::interaction).toList();
  }

  public List<InteractionDto> listForTarget(String action, String targetType, String targetId) {
    return repository.findByActionAndTargetTypeAndTargetIdOrderByCreatedAtDesc(action, targetType, targetId).stream()
        .map(mapper::interaction)
        .toList();
  }

  @Transactional
  public InteractionDto toggle(String userId, String action, InteractionRequest request) {
    return repository.findByUserIdAndActionAndTargetTypeAndTargetId(userId, action, request.targetType(), request.targetId())
        .map(existing -> {
          repository.delete(existing);
          return mapper.interaction(existing);
        })
        .orElseGet(() -> add(userId, action, request));
  }

  @Transactional
  public InteractionDto add(String userId, String action, InteractionRequest request) {
    InteractionRecord record = new InteractionRecord(UUID.randomUUID().toString(), userId, action, request.targetType(), request.targetId());
    record.setLabel(request.label());
    record.setMeta(request.meta());
    record.setCreatedAt(Instant.now());
    return mapper.interaction(repository.save(record));
  }

  @Transactional
  public InteractionDto replace(String userId, String action, InteractionRequest request) {
    repository.deleteByUserIdAndActionAndTargetTypeAndTargetId(userId, action, request.targetType(), request.targetId());
    return add(userId, action, request);
  }

  public long count(String action, String targetType, String targetId) {
    return repository.countByActionAndTargetTypeAndTargetId(action, targetType, targetId);
  }
}
