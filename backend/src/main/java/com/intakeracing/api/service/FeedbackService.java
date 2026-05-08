package com.intakeracing.api.service;

import com.intakeracing.api.domain.FeedbackRecord;
import com.intakeracing.api.domain.UserProfileRecord;
import com.intakeracing.api.dto.FeedbackCreateRequest;
import com.intakeracing.api.dto.FeedbackDto;
import com.intakeracing.api.dto.FeedbackUpdateRequest;
import com.intakeracing.api.repository.FeedbackRepository;
import com.intakeracing.api.repository.UserProfileRepository;
import jakarta.persistence.EntityNotFoundException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FeedbackService {
  private final FeedbackRepository repository;
  private final UserProfileRepository userRepository;
  private final DtoMapper mapper;
  private final JsonSupport json;

  public FeedbackService(FeedbackRepository repository, UserProfileRepository userRepository, DtoMapper mapper, JsonSupport json) {
    this.repository = repository;
    this.userRepository = userRepository;
    this.mapper = mapper;
    this.json = json;
  }

  public List<FeedbackDto> list(String status) {
    if (status != null && !status.isBlank()) {
      return repository.findByStatusOrderByUpdatedAtDesc(status).stream().map(mapper::feedback).toList();
    }
    return repository.findAllByOrderByUpdatedAtDesc().stream().map(mapper::feedback).toList();
  }

  public FeedbackDto get(String id) {
    return mapper.feedback(getRecord(id));
  }

  @Transactional
  public FeedbackDto create(String userId, FeedbackCreateRequest request) {
    UserProfileRecord user = userRepository.findById(userId).orElseThrow();
    FeedbackRecord record = new FeedbackRecord();
    record.setId("fb-" + UUID.randomUUID());
    record.setTitle(request.title());
    record.setDetail(request.detail());
    record.setCategory(request.category());
    record.setModule(request.module());
    record.setStatus("received");
    record.setVotes(1);
    record.setComments(0);
    record.setAuthor(user.getName());
    record.setTags(json.joinTags(request.tags()));
    record.setOfficialReply("已收到，会先整理影响范围和复现路径。");
    record.setCreatedAt(Instant.now());
    record.setUpdatedAt(record.getCreatedAt());
    return mapper.feedback(repository.save(record));
  }

  @Transactional
  public FeedbackDto vote(String id) {
    FeedbackRecord record = getRecord(id);
    record.setVotes(record.getVotes() + 1);
    record.setUpdatedAt(Instant.now());
    return mapper.feedback(repository.save(record));
  }

  @Transactional
  public FeedbackDto update(String id, FeedbackUpdateRequest request) {
    FeedbackRecord record = getRecord(id);
    if (request.status() != null) record.setStatus(request.status());
    if (request.officialReply() != null) record.setOfficialReply(request.officialReply());
    record.setUpdatedAt(Instant.now());
    return mapper.feedback(repository.save(record));
  }

  @Transactional
  public void incrementComments(String id) {
    repository.findById(id).ifPresent(record -> {
      record.setComments(record.getComments() + 1);
      record.setUpdatedAt(Instant.now());
      repository.save(record);
    });
  }

  private FeedbackRecord getRecord(String id) {
    return repository.findById(id).orElseThrow(() -> new EntityNotFoundException("Feedback not found: " + id));
  }
}
