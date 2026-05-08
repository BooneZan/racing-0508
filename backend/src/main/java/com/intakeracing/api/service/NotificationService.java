package com.intakeracing.api.service;

import com.intakeracing.api.domain.NotificationRecord;
import com.intakeracing.api.dto.NotificationDto;
import com.intakeracing.api.repository.NotificationRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {
  private final NotificationRepository repository;
  private final DtoMapper mapper;

  public NotificationService(NotificationRepository repository, DtoMapper mapper) {
    this.repository = repository;
    this.mapper = mapper;
  }

  public List<NotificationDto> list(String userId) {
    return repository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(mapper::notification).toList();
  }

  public long unreadCount(String userId) {
    return repository.countByUserIdAndReadFalse(userId);
  }

  @Transactional
  public NotificationDto create(String userId, String title, String message, String type) {
    NotificationRecord record = new NotificationRecord();
    record.setId("n-" + Instant.now().toEpochMilli());
    record.setUserId(userId);
    record.setTitle(title);
    record.setMessage(message);
    record.setType(type);
    record.setRead(false);
    record.setCreatedAt(Instant.now());
    return mapper.notification(repository.save(record));
  }

  @Transactional
  public void markRead(String userId, String id) {
    repository.findById(id).filter(item -> item.getUserId().equals(userId)).ifPresent(item -> {
      item.setRead(true);
      repository.save(item);
    });
  }

  @Transactional
  public void markAllRead(String userId) {
    repository.findByUserIdOrderByCreatedAtDesc(userId).forEach(item -> {
      item.setRead(true);
      repository.save(item);
    });
  }
}
