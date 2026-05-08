package com.intakeracing.api.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "feedback_records")
public class FeedbackRecord {
  @Id
  private String id;

  @Column(nullable = false, length = 240)
  private String title;

  @Lob
  private String detail;

  @Column(nullable = false, length = 80)
  private String category;

  @Column(nullable = false, length = 80)
  private String module;

  @Column(nullable = false, length = 40)
  private String status;

  private int votes;
  private int comments;

  @Column(length = 120)
  private String author;

  @Column(length = 1200)
  private String tags;

  @Lob
  private String officialReply;

  private Instant createdAt;
  private Instant updatedAt;

  public FeedbackRecord() {
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }

  public String getDetail() {
    return detail;
  }

  public void setDetail(String detail) {
    this.detail = detail;
  }

  public String getCategory() {
    return category;
  }

  public void setCategory(String category) {
    this.category = category;
  }

  public String getModule() {
    return module;
  }

  public void setModule(String module) {
    this.module = module;
  }

  public String getStatus() {
    return status;
  }

  public void setStatus(String status) {
    this.status = status;
  }

  public int getVotes() {
    return votes;
  }

  public void setVotes(int votes) {
    this.votes = votes;
  }

  public int getComments() {
    return comments;
  }

  public void setComments(int comments) {
    this.comments = comments;
  }

  public String getAuthor() {
    return author;
  }

  public void setAuthor(String author) {
    this.author = author;
  }

  public String getTags() {
    return tags;
  }

  public void setTags(String tags) {
    this.tags = tags;
  }

  public String getOfficialReply() {
    return officialReply;
  }

  public void setOfficialReply(String officialReply) {
    this.officialReply = officialReply;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public void setCreatedAt(Instant createdAt) {
    this.createdAt = createdAt;
  }

  public Instant getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(Instant updatedAt) {
    this.updatedAt = updatedAt;
  }
}
