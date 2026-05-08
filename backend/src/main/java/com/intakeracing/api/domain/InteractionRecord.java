package com.intakeracing.api.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "interaction_records")
public class InteractionRecord {
  @Id
  private String id;

  @Column(nullable = false, length = 80)
  private String userId;

  @Column(nullable = false, length = 40)
  private String action;

  @Column(nullable = false, length = 40)
  private String targetType;

  @Column(nullable = false, length = 120)
  private String targetId;

  @Column(length = 300)
  private String label;

  @Column(length = 500)
  private String meta;

  private Instant createdAt;

  public InteractionRecord() {
  }

  public InteractionRecord(String id, String userId, String action, String targetType, String targetId) {
    this.id = id;
    this.userId = userId;
    this.action = action;
    this.targetType = targetType;
    this.targetId = targetId;
    this.createdAt = Instant.now();
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getUserId() {
    return userId;
  }

  public void setUserId(String userId) {
    this.userId = userId;
  }

  public String getAction() {
    return action;
  }

  public void setAction(String action) {
    this.action = action;
  }

  public String getTargetType() {
    return targetType;
  }

  public void setTargetType(String targetType) {
    this.targetType = targetType;
  }

  public String getTargetId() {
    return targetId;
  }

  public void setTargetId(String targetId) {
    this.targetId = targetId;
  }

  public String getLabel() {
    return label;
  }

  public void setLabel(String label) {
    this.label = label;
  }

  public String getMeta() {
    return meta;
  }

  public void setMeta(String meta) {
    this.meta = meta;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public void setCreatedAt(Instant createdAt) {
    this.createdAt = createdAt;
  }
}
