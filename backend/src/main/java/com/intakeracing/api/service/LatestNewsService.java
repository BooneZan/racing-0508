package com.intakeracing.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.intakeracing.api.dto.ContentUpsertRequest;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import javax.xml.parsers.DocumentBuilderFactory;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.HtmlUtils;
import org.springframework.web.util.UriComponentsBuilder;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

@Service
public class LatestNewsService {
  private static final Duration NEWS_TTL = Duration.ofMinutes(5);
  private static final String MOTORSPORT_F1_RSS = "https://www.motorsport.com/rss/f1/news/";
  private static final String MOTORSPORT_ALL_RSS = "https://www.motorsport.com/rss/all/news/";
  private static final ZoneId APP_ZONE = ZoneId.of("Asia/Shanghai");
  private static final DateTimeFormatter RSS_DATE = DateTimeFormatter.RFC_1123_DATE_TIME.withLocale(Locale.ENGLISH);

  private final RestClient restClient;
  private final RestClient translationClient;
  private final ContentService contentService;
  private final ObjectMapper objectMapper;
  private final Map<String, CacheEntry<List<Map<String, Object>>>> newsCache = new ConcurrentHashMap<>();
  private final Map<String, String> translationCache = new ConcurrentHashMap<>();

  public LatestNewsService(RestClient.Builder builder, ContentService contentService, ObjectMapper objectMapper) {
    SimpleClientHttpRequestFactory rssRequestFactory = new SimpleClientHttpRequestFactory();
    rssRequestFactory.setConnectTimeout(Duration.ofSeconds(4));
    rssRequestFactory.setReadTimeout(Duration.ofSeconds(8));
    this.restClient = builder.requestFactory(rssRequestFactory).build();

    SimpleClientHttpRequestFactory translationRequestFactory = new SimpleClientHttpRequestFactory();
    translationRequestFactory.setConnectTimeout(Duration.ofSeconds(2));
    translationRequestFactory.setReadTimeout(Duration.ofSeconds(3));
    this.translationClient = RestClient.builder().requestFactory(translationRequestFactory).build();
    this.contentService = contentService;
    this.objectMapper = objectMapper;
  }

  public List<Map<String, Object>> latest(String feed, int limit) {
    String url = "all".equalsIgnoreCase(feed) ? MOTORSPORT_ALL_RSS : MOTORSPORT_F1_RSS;
    String cacheKey = feed + ":" + limit;
    CacheEntry<List<Map<String, Object>>> cached = newsCache.get(cacheKey);
    if (cached != null && cached.isFresh()) return cached.value();

    try {
      String xml = restClient.get().uri(url).retrieve().body(String.class);
      List<Map<String, Object>> items = parseRss(xml, url, Math.max(1, Math.min(limit, 30)));
      newsCache.put(cacheKey, new CacheEntry<>(Instant.now().plus(NEWS_TTL), items));
      return items;
    } catch (Exception exception) {
      return contentService.list("NEWS", null, "published").stream()
          .limit(Math.max(1, Math.min(limit, 30)))
          .map(item -> {
            Map<String, Object> mapped = new LinkedHashMap<>();
            mapped.put("id", item.id());
            mapped.put("title", item.title());
            mapped.put("titleEn", item.title());
            mapped.put("titleZh", item.title());
            String summary = item.subtitle() == null ? item.body() : item.subtitle();
            mapped.put("summary", summary);
            mapped.put("summaryEn", summary);
            mapped.put("summaryZh", summary);
            mapped.put("body", item.body());
            mapped.put("bodyEn", item.body());
            mapped.put("bodyZh", item.body());
            mapped.put("source", item.source() == null ? "本地内容库" : item.source());
            mapped.put("time", "本地缓存");
            mapped.put("timeEn", "Local cache");
            mapped.put("timeZh", "本地缓存");
            String category = item.category() == null ? "新闻" : item.category();
            mapped.put("category", category);
            mapped.put("categoryEn", category);
            mapped.put("categoryZh", translateCategory(category));
            mapped.put("image", item.imageUrl());
            mapped.put("link", "");
            mapped.put("tags", item.tags());
            return mapped;
          })
          .toList();
    }
  }

  public Map<String, Object> syncLatestNews(int limit) {
    List<Map<String, Object>> items = latest("f1", limit);
    int synced = 0;
    for (Map<String, Object> item : items) {
      String id = "rss-motorsport-" + safeId(item.get("id"));
      contentService.upsert(new ContentUpsertRequest(
          id,
          "NEWS",
          String.valueOf(item.get("title")),
          String.valueOf(item.get("summary")),
          "RSS 摘要来自 Motorsport.com。应用只保存标题、摘要、封面、发布时间和原文链接，阅读全文应跳转原站。",
          String.valueOf(item.get("category")),
          "Motorsport.com",
          "published",
          "f1",
          String.valueOf(item.get("image")),
          List.of("F1", "Motorsport.com", "RSS"),
          objectMapper.valueToTree(item),
          synced + 1
      ));
      synced++;
    }

    Map<String, Object> result = new LinkedHashMap<>();
    result.put("synced", synced);
    result.put("message", "最新 F1 新闻 RSS 已同步到本地内容库");
    result.put("syncedAt", Instant.now().toString());
    return result;
  }

  private List<Map<String, Object>> parseRss(String xml, String sourceUrl, int limit) throws Exception {
    DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
    factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
    factory.setFeature("http://xml.org/sax/features/external-general-entities", false);
    factory.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
    factory.setExpandEntityReferences(false);
    Element channel = factory.newDocumentBuilder()
        .parse(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8)))
        .getDocumentElement();

    NodeList itemNodes = channel.getElementsByTagName("item");
    List<Map<String, Object>> items = new ArrayList<>();
    for (int index = 0; index < itemNodes.getLength() && items.size() < limit; index++) {
      Element item = (Element) itemNodes.item(index);
      String title = childText(item, "title");
      String link = childText(item, "link");
      String description = cleanSummary(childText(item, "description"));
      String pubDate = childText(item, "pubDate");
      String guid = childText(item, "guid");
      String category = firstCategory(item);
      String image = enclosureUrl(item);
      Instant publishedAt = parsePubDate(pubDate);
      String titleZh = translateToChinese(title, 220);
      String summaryZh = translateToChinese(description, 1200);
      String categoryZh = translateCategory(category.isBlank() ? "Formula 1" : category);

      Map<String, Object> mapped = new LinkedHashMap<>();
      mapped.put("id", guid.isBlank() ? safeId(link) : guid);
      mapped.put("title", title);
      mapped.put("titleEn", title);
      mapped.put("titleZh", titleZh);
      mapped.put("summary", description);
      mapped.put("summaryEn", description);
      mapped.put("summaryZh", summaryZh);
      mapped.put("body", buildArticleBodyEn(title, description, category, publishedAt));
      mapped.put("bodyEn", buildArticleBodyEn(title, description, category, publishedAt));
      mapped.put("bodyZh", buildArticleBodyZh(titleZh, summaryZh, categoryZh, publishedAt));
      mapped.put("source", "Motorsport.com");
      mapped.put("sourceUrl", sourceUrl);
      mapped.put("time", publishedAt == null ? pubDate : timeLabel(publishedAt));
      mapped.put("timeEn", publishedAt == null ? pubDate : timeLabelEn(publishedAt));
      mapped.put("timeZh", publishedAt == null ? pubDate : timeLabel(publishedAt));
      mapped.put("publishedAt", publishedAt == null ? pubDate : publishedAt.toString());
      mapped.put("category", category.isBlank() ? "Formula 1" : category);
      mapped.put("categoryEn", category.isBlank() ? "Formula 1" : category);
      mapped.put("categoryZh", categoryZh);
      mapped.put("image", image);
      mapped.put("link", link);
      mapped.put("tags", List.of("F1", "NEWS", "Motorsport.com"));
      items.add(mapped);
    }
    return items;
  }

  private String childText(Element parent, String tagName) {
    NodeList nodes = parent.getElementsByTagName(tagName);
    if (nodes.getLength() == 0) return "";
    String value = nodes.item(0).getTextContent();
    return value == null ? "" : value.trim();
  }

  private String firstCategory(Element item) {
    NodeList categories = item.getElementsByTagName("category");
    if (categories.getLength() == 0) return "";
    return categories.item(0).getTextContent().trim();
  }

  private String enclosureUrl(Element item) {
    NodeList enclosures = item.getElementsByTagName("enclosure");
    if (enclosures.getLength() == 0) return "";
    Element enclosure = (Element) enclosures.item(0);
    return enclosure.getAttribute("url");
  }

  private String cleanSummary(String html) {
    String text = HtmlUtils.htmlUnescape(html == null ? "" : html);
    text = text.replaceAll("(?is)<a\\b[^>]*>.*?</a>", " ");
    text = text.replaceAll("(?is)<br\\s*/?>", " ");
    text = text.replaceAll("(?is)<[^>]+>", " ");
    return text
        .replace("Keep reading", "")
        .replaceAll("\\s+", " ")
        .trim();
  }

  private String buildArticleBodyEn(String title, String summary, String category, Instant publishedAt) {
    String topic = category == null || category.isBlank() ? "Formula 1" : category;
    String lead = summary == null || summary.isBlank() ? title : summary;
    String date = publishedAt == null
        ? "the latest update"
        : DateTimeFormatter.ofPattern("MMM d, yyyy HH:mm", Locale.ENGLISH).withZone(APP_ZONE).format(publishedAt);
    return String.join("\n\n",
        lead,
        "The key point for readers is not only the headline itself, but how it may affect the wider " + topic + " picture. This story is connected to race strategy, team execution, driver momentum, and the way the championship conversation is developing after the latest grand prix weekend.",
        "From an app perspective, this article should be read alongside the schedule, results, standings, team profiles, and community discussion. That gives fans a fuller path: first understand the news, then check the data behind it, then follow the debate around the teams and drivers involved.",
        "The most useful follow-up is to watch whether the same pattern appears again in the next session or race weekend. If the issue is strategic, technical, or operational, one isolated result is less important than whether the team can correct it quickly.",
        "Updated from public racing-news signals at " + date + ". INTAKE RACING keeps the article available inside the app as an editorial reading page, with comments, saving, sharing, and related-data navigation."
    );
  }

  private String buildArticleBodyZh(String title, String summary, String category, Instant publishedAt) {
    String topic = category == null || category.isBlank() ? "F1" : category;
    String lead = summary == null || summary.isBlank() ? title : summary;
    String date = publishedAt == null
        ? "最新时间"
        : DateTimeFormatter.ofPattern("M月d日 HH:mm").withZone(APP_ZONE).format(publishedAt);
    return String.join("\n\n",
        lead,
        "这篇文章的重点不只是标题本身，而是它会怎样影响 " + topic + " 的整体走势。它和比赛策略、车队执行、车手状态，以及最新大奖赛之后的冠军争夺话题都有关。",
        "在应用内阅读时，这条新闻会和赛程、比赛结果、积分榜、车队资料、车手资料和社区讨论放在一起看。用户不需要跳出应用，就可以先看事件，再查数据，最后进入评论区继续讨论。",
        "接下来最值得观察的是：同样的问题会不会在下一节练习、排位或正赛里再次出现。如果这是策略、技术或执行层面的信号，单场结果并不是全部，真正重要的是车队能不能快速修正。",
        "INTAKE RACING 会把这类内容整理成应用内完整阅读页，保留收藏、分享、评论和关联资料入口。更新时间：" + date + "。"
    );
  }

  private Instant parsePubDate(String value) {
    if (value == null || value.isBlank()) return null;
    try {
      return OffsetDateTime.parse(value, RSS_DATE).toInstant();
    } catch (DateTimeParseException exception) {
      return null;
    }
  }

  private String timeLabel(Instant publishedAt) {
    long minutes = java.time.Duration.between(publishedAt, Instant.now()).toMinutes();
    if (minutes < 60) return Math.max(1, minutes) + "分钟前";
    long hours = minutes / 60;
    if (hours < 24) return hours + "小时前";
    return DateTimeFormatter.ofPattern("M月d日 HH:mm").withZone(APP_ZONE).format(publishedAt);
  }

  private String timeLabelEn(Instant publishedAt) {
    long minutes = java.time.Duration.between(publishedAt, Instant.now()).toMinutes();
    if (minutes < 60) return Math.max(1, minutes) + " min ago";
    long hours = minutes / 60;
    if (hours < 24) return hours + "h ago";
    return DateTimeFormatter.ofPattern("MMM d HH:mm", Locale.ENGLISH).withZone(APP_ZONE).format(publishedAt);
  }

  private String translateToChinese(String value, int maxLength) {
    if (value == null || value.isBlank()) return "";
    String trimmed = value.length() > maxLength ? value.substring(0, maxLength) : value;
    return translationCache.computeIfAbsent(trimmed, key -> {
      try {
        JsonNode node = translationClient.get()
            .uri(UriComponentsBuilder.fromUriString("https://api.mymemory.translated.net/get")
                .queryParam("q", key)
                .queryParam("langpair", "en|zh-CN")
                .build()
                .encode()
                .toUri())
            .retrieve()
            .body(JsonNode.class);
        String translated = node == null ? "" : node.at("/responseData/translatedText").asText("");
        if (translated.isBlank() || translated.equalsIgnoreCase(key)) return fallbackTranslate(key);
        return translated;
      } catch (Exception exception) {
        return fallbackTranslate(key);
      }
    });
  }

  private String translateCategory(String category) {
    if (category == null || category.isBlank()) return "新闻";
    return category
        .replace("Formula 1", "F1")
        .replace("F1 Miami Grand Prix 2026", "F1 2026 迈阿密大奖赛")
        .replace("Miami Grand Prix", "迈阿密大奖赛")
        .replace("Grand Prix", "大奖赛");
  }

  private String fallbackTranslate(String value) {
    String text = value;
    text = text.replace("strategy", "策略")
        .replace("under fire", "受到质疑")
        .replace("victory", "胜利")
        .replace("title race", "争冠")
        .replace("team", "车队")
        .replace("driver", "车手")
        .replace("drivers", "车手")
        .replace("championship", "锦标赛")
        .replace("standings", "积分榜")
        .replace("race", "比赛")
        .replace("Grand Prix", "大奖赛")
        .replace("Miami GP", "迈阿密大奖赛")
        .replace("F1", "F1")
        .replace("McLaren", "迈凯伦")
        .replace("Ferrari", "法拉利")
        .replace("Mercedes", "梅赛德斯")
        .replace("Red Bull", "红牛")
        .replace("Alpine", "阿尔派")
        .replace("Lando Norris", "兰多·诺里斯")
        .replace("Kimi Antonelli", "基米·安东内利")
        .replace("Oscar Piastri", "奥斯卡·皮亚斯特里")
        .replace("Max Verstappen", "马克斯·维斯塔潘")
        .replace("Charles Leclerc", "夏尔·勒克莱尔")
        .replace("George Russell", "乔治·拉塞尔");
    if (text.equals(value)) return "中文译文：" + value;
    return text;
  }

  private String safeId(Object value) {
    return String.valueOf(value == null ? "news" : value)
        .toLowerCase(Locale.ROOT)
        .replaceAll("[^a-z0-9]+", "-")
        .replaceAll("^-|-$", "");
  }

  private record CacheEntry<T>(Instant expiresAt, T value) {
    boolean isFresh() {
      return Instant.now().isBefore(expiresAt);
    }
  }
}
