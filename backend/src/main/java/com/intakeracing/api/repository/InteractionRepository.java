package com.intakeracing.api.repository;

import com.intakeracing.api.domain.InteractionRecord;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InteractionRepository extends JpaRepository<InteractionRecord, String> {
  List<InteractionRecord> findByUserIdAndActionOrderByCreatedAtDesc(String userId, String action);
  List<InteractionRecord> findByUserIdAndActionAndTargetTypeOrderByCreatedAtDesc(String userId, String action, String targetType);
  List<InteractionRecord> findByActionAndTargetTypeOrderByCreatedAtDesc(String action, String targetType);
  List<InteractionRecord> findByActionAndTargetTypeAndTargetIdOrderByCreatedAtDesc(String action, String targetType, String targetId);
  Optional<InteractionRecord> findByUserIdAndActionAndTargetTypeAndTargetId(String userId, String action, String targetType, String targetId);
  long countByActionAndTargetTypeAndTargetId(String action, String targetType, String targetId);
  void deleteByUserIdAndActionAndTargetTypeAndTargetId(String userId, String action, String targetType, String targetId);
}
