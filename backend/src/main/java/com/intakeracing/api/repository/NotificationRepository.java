package com.intakeracing.api.repository;

import com.intakeracing.api.domain.NotificationRecord;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<NotificationRecord, String> {
  List<NotificationRecord> findByUserIdOrderByCreatedAtDesc(String userId);
  long countByUserIdAndReadFalse(String userId);
}
