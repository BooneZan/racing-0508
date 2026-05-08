package com.intakeracing.api.repository;

import com.intakeracing.api.domain.FeedbackRecord;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FeedbackRepository extends JpaRepository<FeedbackRecord, String> {
  List<FeedbackRecord> findByStatusOrderByUpdatedAtDesc(String status);
  List<FeedbackRecord> findAllByOrderByUpdatedAtDesc();
}
