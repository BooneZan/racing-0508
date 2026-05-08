package com.intakeracing.api.repository;

import com.intakeracing.api.domain.CommentRecord;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<CommentRecord, String> {
  List<CommentRecord> findByTargetTypeAndTargetIdOrderByCreatedAtDesc(String targetType, String targetId);
  List<CommentRecord> findByUserIdOrderByCreatedAtDesc(String userId);
  long countByTargetTypeAndTargetId(String targetType, String targetId);
}
