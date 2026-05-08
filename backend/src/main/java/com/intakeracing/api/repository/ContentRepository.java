package com.intakeracing.api.repository;

import com.intakeracing.api.domain.ContentRecord;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContentRepository extends JpaRepository<ContentRecord, String> {
  List<ContentRecord> findByKindOrderBySortOrderAscCreatedAtDesc(String kind);
  List<ContentRecord> findByKindAndSeriesIdOrderBySortOrderAscCreatedAtDesc(String kind, String seriesId);
  List<ContentRecord> findByKindAndStatusOrderBySortOrderAscCreatedAtDesc(String kind, String status);
}
