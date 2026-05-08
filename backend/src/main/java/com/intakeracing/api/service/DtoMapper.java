package com.intakeracing.api.service;

import com.intakeracing.api.domain.CommentRecord;
import com.intakeracing.api.domain.ContentRecord;
import com.intakeracing.api.domain.FeedbackRecord;
import com.intakeracing.api.domain.InteractionRecord;
import com.intakeracing.api.domain.NotificationRecord;
import com.intakeracing.api.domain.UserProfileRecord;
import com.intakeracing.api.dto.CommentDto;
import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.dto.FeedbackDto;
import com.intakeracing.api.dto.InteractionDto;
import com.intakeracing.api.dto.NotificationDto;
import com.intakeracing.api.dto.ProfileDto;
import org.springframework.stereotype.Component;

@Component
public class DtoMapper {
  private final JsonSupport json;

  public DtoMapper(JsonSupport json) {
    this.json = json;
  }

  public ContentDto content(ContentRecord record) {
    return new ContentDto(
        record.getId(),
        record.getKind(),
        record.getTitle(),
        record.getSubtitle(),
        record.getBody(),
        record.getCategory(),
        record.getSource(),
        record.getStatus(),
        record.getSeriesId(),
        record.getImageUrl(),
        json.splitTags(record.getTags()),
        json.toNode(record.getDataJson()),
        record.getSortOrder(),
        record.getCreatedAt(),
        record.getUpdatedAt()
    );
  }

  public ProfileDto profile(UserProfileRecord record) {
    return new ProfileDto(
        record.getId(),
        record.getName(),
        record.getHandle(),
        record.getAvatar(),
        record.getBio(),
        record.getTeam(),
        record.getLevel(),
        record.getBestLap(),
        record.getFocusEntityId(),
        json.toStringList(record.getFavoriteGamesJson()),
        json.toStringList(record.getRigJson()),
        record.getUpdatedAt()
    );
  }

  public InteractionDto interaction(InteractionRecord record) {
    return new InteractionDto(
        record.getId(),
        record.getUserId(),
        record.getAction(),
        record.getTargetType(),
        record.getTargetId(),
        record.getLabel(),
        record.getMeta(),
        record.getCreatedAt()
    );
  }

  public CommentDto comment(CommentRecord record) {
    return new CommentDto(
        record.getId(),
        record.getTargetType(),
        record.getTargetId(),
        record.getUserId(),
        record.getUserName(),
        record.getAvatar(),
        record.getRole(),
        record.getText(),
        record.getLikes(),
        record.getCreatedAt()
    );
  }

  public FeedbackDto feedback(FeedbackRecord record) {
    return new FeedbackDto(
        record.getId(),
        record.getTitle(),
        record.getDetail(),
        record.getCategory(),
        record.getModule(),
        record.getStatus(),
        record.getVotes(),
        record.getComments(),
        record.getAuthor(),
        json.splitTags(record.getTags()),
        record.getOfficialReply(),
        record.getCreatedAt(),
        record.getUpdatedAt()
    );
  }

  public NotificationDto notification(NotificationRecord record) {
    return new NotificationDto(
        record.getId(),
        record.getUserId(),
        record.getTitle(),
        record.getMessage(),
        record.getType(),
        record.isRead(),
        record.getCreatedAt()
    );
  }
}
