package com.intakeracing.api.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "user_profiles")
public class UserProfileRecord {
  @Id
  private String id;

  @Column(nullable = false, length = 120)
  private String name;

  @Column(nullable = false, length = 80)
  private String handle;

  @Column(length = 600)
  private String avatar;

  @Lob
  private String bio;

  @Column(length = 120)
  private String team;

  @Column(length = 120)
  private String level;

  @Column(length = 160)
  private String bestLap;

  @Column(length = 120)
  private String focusEntityId;

  @Lob
  private String favoriteGamesJson;

  @Lob
  private String rigJson;

  private Instant updatedAt;

  public UserProfileRecord() {
  }

  public UserProfileRecord(String id) {
    this.id = id;
  }

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getHandle() {
    return handle;
  }

  public void setHandle(String handle) {
    this.handle = handle;
  }

  public String getAvatar() {
    return avatar;
  }

  public void setAvatar(String avatar) {
    this.avatar = avatar;
  }

  public String getBio() {
    return bio;
  }

  public void setBio(String bio) {
    this.bio = bio;
  }

  public String getTeam() {
    return team;
  }

  public void setTeam(String team) {
    this.team = team;
  }

  public String getLevel() {
    return level;
  }

  public void setLevel(String level) {
    this.level = level;
  }

  public String getBestLap() {
    return bestLap;
  }

  public void setBestLap(String bestLap) {
    this.bestLap = bestLap;
  }

  public String getFocusEntityId() {
    return focusEntityId;
  }

  public void setFocusEntityId(String focusEntityId) {
    this.focusEntityId = focusEntityId;
  }

  public String getFavoriteGamesJson() {
    return favoriteGamesJson;
  }

  public void setFavoriteGamesJson(String favoriteGamesJson) {
    this.favoriteGamesJson = favoriteGamesJson;
  }

  public String getRigJson() {
    return rigJson;
  }

  public void setRigJson(String rigJson) {
    this.rigJson = rigJson;
  }

  public Instant getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(Instant updatedAt) {
    this.updatedAt = updatedAt;
  }
}
