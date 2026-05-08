package com.intakeracing.api.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class JsonSupport {
  private static final TypeReference<List<String>> STRING_LIST = new TypeReference<>() {
  };

  private final ObjectMapper objectMapper;

  public JsonSupport(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  public String toJson(Object value) {
    if (value == null) return null;
    try {
      return objectMapper.writeValueAsString(value);
    } catch (JsonProcessingException exception) {
      throw new IllegalArgumentException("Unable to serialize JSON payload", exception);
    }
  }

  public JsonNode toNode(String json) {
    if (json == null || json.isBlank()) return objectMapper.createObjectNode();
    try {
      return objectMapper.readTree(json);
    } catch (JsonProcessingException exception) {
      return objectMapper.createObjectNode();
    }
  }

  public List<String> toStringList(String json) {
    if (json == null || json.isBlank()) return List.of();
    try {
      return objectMapper.readValue(json, STRING_LIST);
    } catch (JsonProcessingException exception) {
      return List.of();
    }
  }

  public List<String> splitTags(String tags) {
    if (tags == null || tags.isBlank()) return List.of();
    return List.of(tags.split(",")).stream()
        .map(String::trim)
        .filter(value -> !value.isEmpty())
        .toList();
  }

  public String joinTags(List<String> tags) {
    if (tags == null || tags.isEmpty()) return "";
    return String.join(", ", tags.stream().map(String::trim).filter(value -> !value.isEmpty()).toList());
  }
}
