package com.intakeracing.api.service;

import com.intakeracing.api.domain.CommentRecord;
import com.intakeracing.api.domain.UserProfileRecord;
import com.intakeracing.api.dto.CommentCreateRequest;
import com.intakeracing.api.dto.CommentDto;
import com.intakeracing.api.repository.CommentRepository;
import com.intakeracing.api.repository.UserProfileRepository;
import jakarta.persistence.EntityNotFoundException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CommentService {
  private final CommentRepository commentRepository;
  private final UserProfileRepository userRepository;
  private final DtoMapper mapper;

  public CommentService(CommentRepository commentRepository, UserProfileRepository userRepository, DtoMapper mapper) {
    this.commentRepository = commentRepository;
    this.userRepository = userRepository;
    this.mapper = mapper;
  }

  public List<CommentDto> list(String targetType, String targetId) {
    return commentRepository.findByTargetTypeAndTargetIdOrderByCreatedAtDesc(targetType, targetId).stream()
        .map(mapper::comment)
        .toList();
  }

  public List<CommentDto> listByUser(String userId) {
    return commentRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
        .map(mapper::comment)
        .toList();
  }

  @Transactional
  public CommentDto create(String userId, CommentCreateRequest request) {
    UserProfileRecord user = userRepository.findById(userId).orElseThrow();
    CommentRecord record = new CommentRecord();
    record.setId(UUID.randomUUID().toString());
    record.setTargetType(request.targetType());
    record.setTargetId(request.targetId());
    record.setUserId(userId);
    record.setUserName(user.getName());
    record.setAvatar(user.getAvatar());
    record.setRole(request.role());
    record.setText(request.text());
    record.setLikes(0);
    record.setCreatedAt(Instant.now());
    return mapper.comment(commentRepository.save(record));
  }

  @Transactional
  public CommentDto like(String id) {
    CommentRecord record = commentRepository.findById(id)
        .orElseThrow(() -> new EntityNotFoundException("Comment not found: " + id));
    record.setLikes(record.getLikes() + 1);
    return mapper.comment(commentRepository.save(record));
  }
}
