package com.intakeracing.api.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.intakeracing.api.domain.ContentRecord;
import com.intakeracing.api.repository.ContentRepository;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(30)
public class AdminCompletenessSeeder implements CommandLineRunner {
  private final ContentRepository contentRepository;
  private final ObjectMapper objectMapper;

  public AdminCompletenessSeeder(ContentRepository contentRepository, ObjectMapper objectMapper) {
    this.contentRepository = contentRepository;
    this.objectMapper = objectMapper;
  }

  @Override
  public void run(String... args) {
    seedEditorialLibrary();
    seedMotorsportOperations();
    seedSimRacingLibrary();
  }

  private void seedEditorialLibrary() {
    save(content(
        "analysis-f1-tyre-window",
        "ANALYSIS",
        "轮胎窗口解析：为什么同一套中性胎在不同车队手里差这么多",
        "技术/数据分析",
        "用于承载 Motorsport.com 式深度内容：策略、轮胎、升级件、数据趋势和赛后复盘。",
        "技术分析",
        "编辑部",
        "published",
        "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&q=80&w=900",
        "f1",
        List.of("F1", "Analysis", "Tyre"),
        Map.of("shareTargets", List.of("Facebook", "X", "WhatsApp", "LinkedIn", "Pinterest", "Viber"), "related", List.of("race-f1-italy", "standing-f1-2026-drivers"), "readMinutes", 8),
        1
    ));
    save(content(
        "interview-engineer-front-wing",
        "INTERVIEW",
        "工程师访谈：新规前翼如何改变入弯信心",
        "采访 / 技术负责人",
        "采访类内容可以挂车队、车手、赛事和技术标签，文章页继续支持评论、点赞、收藏和分享。",
        "采访",
        "编辑部",
        "published",
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=900",
        "f1",
        List.of("F1", "Interview", "Tech"),
        Map.of("guest", "Technical Director", "team", "Ferrari", "relatedTeams", List.of("team-ferrari")),
        2
    ));
    save(content(
        "video-miami-debrief",
        "VIDEO",
        "Miami GP 赛后短评：安全车之后的三种选择",
        "视频 / 06:32",
        "视频库支持按 Driver、Team、Event、Location、Date 过滤，后台维护视频地址和封面。",
        "赛后回顾",
        "视频中心",
        "published",
        "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=900",
        "f1",
        List.of("F1", "Video", "Miami"),
        Map.of("duration", "06:32", "filters", List.of("Driver", "Team", "Event", "Location", "Date"), "videoUrl", "https://example.com/video/miami-debrief"),
        1
    ));
    save(content(
        "gallery-wec-paddock",
        "PHOTO_GALLERY",
        "WEC 勒芒周六围场图集",
        "Photo Gallery / 48 张",
        "图片库用于维护赛事高清图、图集数量、日期、摄影师和关联赛事。",
        "图集",
        "图片库",
        "published",
        "https://images.unsplash.com/photo-1547915707-146aa238805f?auto=format&fit=crop&q=80&w=900",
        "wec",
        List.of("WEC", "Gallery", "Le Mans"),
        Map.of("photoCount", 48, "event", "Le Mans", "date", "2026-06-13"),
        1
    ));
  }

  private void seedMotorsportOperations() {
    save(content(
        "race-result-f1-miami-2026",
        "RACE_RESULT",
        "F1 Miami GP 正赛结果",
        "2026 / Round 4 / Race",
        "正赛结果支持名次、车手、车队、圈数、总时间/差距、进站次数、积分和退赛原因。",
        "Race",
        "Jolpica-F1",
        "published",
        null,
        "f1",
        List.of("F1", "Results", "Miami"),
        Map.of("season", 2026, "round", 4, "rows", List.of(
            Map.of("position", 1, "driver", "Lando Norris", "team", "McLaren", "laps", 57, "time", "1:31:12.432", "points", 25, "pitStops", 2),
            Map.of("position", 2, "driver", "Charles Leclerc", "team", "Ferrari", "laps", 57, "gap", "+3.418s", "points", 18, "pitStops", 2)
        )),
        1
    ));
    save(content(
        "qualifying-result-f1-miami-2026",
        "QUALIFYING_RESULT",
        "F1 Miami GP 排位结果",
        "2026 / Round 4 / Qualifying",
        "排位结果支持 Q1/Q2/Q3 或冲刺排位，前台可切换每节成绩。",
        "Qualifying",
        "Jolpica-F1",
        "published",
        null,
        "f1",
        List.of("F1", "Qualifying", "Miami"),
        Map.of("season", 2026, "round", 4, "rows", List.of(
            Map.of("position", 1, "driver", "Charles Leclerc", "team", "Ferrari", "q3", "1:26.184"),
            Map.of("position", 2, "driver", "Lando Norris", "team", "McLaren", "q3", "1:26.302")
        )),
        2
    ));
    save(content(
        "lap-time-f1-miami-sample",
        "LAP_TIME",
        "F1 Miami GP 圈速样例",
        "OpenF1/Jolpica 快照",
        "圈速数据不手动逐圈录入，后台从 Jolpica 或 OpenF1 拉取后保存为快照。",
        "Race laps",
        "OpenF1",
        "synced",
        null,
        "f1",
        List.of("F1", "Lap times", "OpenF1"),
        Map.of("provider", "OpenF1", "sessionKey", "latest", "rows", List.of(
            Map.of("driver_number", 16, "lap_number", 12, "lap_duration", 87.432),
            Map.of("driver_number", 4, "lap_number", 12, "lap_duration", 87.508)
        )),
        3
    ));
    save(content(
        "pit-stop-f1-miami-sample",
        "PIT_STOP",
        "F1 Miami GP 进站与轮胎历史",
        "Pit / Stints",
        "进站、stint 和轮胎历史用于策略分析页，优先走外部接口快照。",
        "Pit stops",
        "OpenF1",
        "synced",
        null,
        "f1",
        List.of("F1", "Pit", "Tyre"),
        Map.of("provider", "OpenF1", "rows", List.of(
            Map.of("driver_number", 44, "lap_number", 19, "duration", 2.41, "compound", "MEDIUM"),
            Map.of("driver_number", 81, "lap_number", 20, "duration", 2.35, "compound", "HARD")
        )),
        4
    ));
    save(content(
        "live-session-openf1-latest",
        "LIVE_SESSION",
        "OpenF1 latest session 索引",
        "meeting_key / session_key",
        "后台先维护或同步 session_key，之后才能查询圈速、遥测、天气、Race Control 等细项。",
        "OpenF1",
        "OpenF1",
        "active",
        null,
        "f1",
        List.of("F1", "OpenF1", "Session"),
        Map.of("provider", "OpenF1", "meetingKey", "latest", "sessionKey", "latest", "syncTargets", List.of("drivers", "laps", "car_data", "weather", "race_control", "team_radio")),
        1
    ));
    save(content(
        "telemetry-openf1-sample",
        "TELEMETRY_SNAPSHOT",
        "OpenF1 遥测快照样例",
        "速度 / 油门 / 刹车 / RPM",
        "遥测数据量很大，后台只做按条件查询和快照保存，不做人工录入。",
        "car_data",
        "OpenF1",
        "synced",
        null,
        "f1",
        List.of("F1", "Telemetry", "OpenF1"),
        Map.of("provider", "OpenF1", "endpoint", "car_data", "params", Map.of("session_key", "latest", "driver_number", "44"), "rows", List.of(
            Map.of("driver_number", 44, "speed", 312, "throttle", 100, "brake", 0, "rpm", 11840, "n_gear", 8)
        )),
        2
    ));
    save(content(
        "weather-openf1-sample",
        "WEATHER_SNAPSHOT",
        "OpenF1 天气快照样例",
        "Track temp / Air temp / Rainfall",
        "天气数据用于直播页和赛后分析页，后台按 session_key 同步。",
        "weather",
        "OpenF1",
        "synced",
        null,
        "f1",
        List.of("F1", "Weather", "OpenF1"),
        Map.of("provider", "OpenF1", "rows", List.of(Map.of("air_temperature", 28.2, "track_temperature", 42.6, "humidity", 61, "rainfall", 0))),
        3
    ));
    save(content(
        "race-control-openf1-sample",
        "RACE_CONTROL",
        "OpenF1 Race Control 消息样例",
        "Flags / Safety Car / Investigation",
        "赛会控制消息用于 Live Text 和实时赛事页，后台可从 OpenF1 同步。",
        "race_control",
        "OpenF1",
        "synced",
        null,
        "f1",
        List.of("F1", "Race Control", "OpenF1"),
        Map.of("provider", "OpenF1", "messages", List.of(Map.of("lap_number", 22, "category", "Flag", "message", "YELLOW FLAG IN SECTOR 2"))),
        4
    ));
    save(content(
        "team-radio-openf1-sample",
        "TEAM_RADIO",
        "OpenF1 车队语音索引样例",
        "Radio clips",
        "车队语音只保存索引和音频 URL，前台按版权和可用性展示。",
        "team_radio",
        "OpenF1",
        "synced",
        null,
        "f1",
        List.of("F1", "Team Radio", "OpenF1"),
        Map.of("provider", "OpenF1", "clips", List.of(Map.of("driver_number", 16, "date", "2026-05-03T20:14:00Z", "recording_url", "https://example.com/radio.mp3"))),
        5
    ));
    save(content(
        "driver-rating-f1-miami",
        "DRIVER_RATING",
        "F1 Miami GP 读者车手评分",
        "互动评分 / 赛后",
        "用户给每位车手赛后评分，展示读者评分榜，不等同于官方积分。",
        "Driver Ratings",
        "社区互动",
        "published",
        null,
        "f1",
        List.of("F1", "Driver Ratings", "Miami"),
        Map.of("voteCount", 1286, "rows", List.of(
            Map.of("driver", "Charles Leclerc", "average", 8.7, "votes", 842),
            Map.of("driver", "Lando Norris", "average", 8.5, "votes", 913)
        )),
        6
    ));
  }

  private void seedSimRacingLibrary() {
    save(content(
        "brand-fanatec",
        "EQUIPMENT_BRAND",
        "Fanatec",
        "方向盘 / 基座 / 踏板 / 生态",
        "品牌库用于维护产品线、售后区域、价格段、生态兼容和推荐人群。",
        "brand",
        "模拟资料库",
        "active",
        "https://images.unsplash.com/photo-1614200179396-2bdb77ebf81b?auto=format&fit=crop&q=80&w=900",
        null,
        List.of("品牌", "Fanatec"),
        Map.of("country", "Germany", "website", "https://fanatec.com", "productLines", List.of("CSL", "ClubSport", "Podium"), "priceBand", "入门到高端"),
        3
    ));
    save(content(
        "brand-asetek",
        "EQUIPMENT_BRAND",
        "Asetek SimSports",
        "直驱基座 / 踏板 / 高端生态",
        "高端模拟设备品牌资料，可关联设备库、兼容性库和买前咨询。",
        "brand",
        "模拟资料库",
        "active",
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=900",
        null,
        List.of("品牌", "Asetek"),
        Map.of("country", "Denmark", "website", "https://www.asetek.com/simsports/", "productLines", List.of("La Prima", "Forte", "Invicta"), "priceBand", "进阶到高端"),
        4
    ));
    save(content(
        "eq-type-shifter",
        "EQUIPMENT_TYPE",
        "排挡",
        "H 档 / 序列档 / 混合结构",
        "排挡类型支持维护结构、手感、固定方式、噪音和适配游戏。",
        "control",
        "模拟资料库",
        "active",
        null,
        null,
        List.of("设备类型", "排挡"),
        Map.of("specFields", List.of("档位结构", "材质", "固定方式", "噪音", "平台"), "buyerQuestions", List.of("H 档还是序列档", "是否需要桌夹", "游戏是否支持手动挡")),
        4
    ));
    save(content(
        "eq-type-vr",
        "EQUIPMENT_TYPE",
        "显示器 / VR",
        "单屏 / 三屏 / 头显",
        "显示设备类型支持维护视野、刷新率、分辨率、空间要求和性能需求。",
        "display",
        "模拟资料库",
        "active",
        null,
        null,
        List.of("设备类型", "显示器", "VR"),
        Map.of("specFields", List.of("刷新率", "分辨率", "FOV", "接口", "性能需求"), "buyerQuestions", List.of("单屏还是三屏", "是否晕 VR", "显卡性能")),
        5
    ));
    save(content(
        "game-lmu",
        "GAME",
        "Le Mans Ultimate",
        "WEC / Hypercar / LMGT3",
        "游戏库用于沉淀入门攻略、推荐服务器、常见设置、联机问题和圈速活动。",
        "game",
        "模拟",
        "active",
        "https://images.unsplash.com/photo-1547915707-146aa238805f?auto=format&fit=crop&q=80&w=900",
        null,
        List.of("LMU", "WEC", "Hypercar"),
        Map.of("platforms", List.of("PC"), "tabs", List.of("新手", "设置", "MOD", "联机", "问题反馈"), "servers", List.of("WEC Practice", "Community Endurance")),
        3
    ));
    save(content(
        "game-ea-wrc",
        "GAME",
        "EA Sports WRC",
        "拉力 / 赛段 / 手刹",
        "拉力游戏页重点承载手刹、序列档、赛段复盘、设置模板和比赛活动。",
        "game",
        "模拟",
        "active",
        "https://images.unsplash.com/photo-1558980394-4c7c9299fe96?auto=format&fit=crop&q=80&w=900",
        null,
        List.of("WRC", "Rally", "EA WRC"),
        Map.of("platforms", List.of("PC", "PlayStation", "Xbox"), "tabs", List.of("新手", "设置", "赛段", "联机", "问题反馈")),
        4
    ));
    save(content(
        "track-sim-monza",
        "TRACK",
        "Monza",
        "ACC / iRacing / rFactor 2",
        "模拟赛道库用于把帖子、设置、圈速榜和活动挂到具体赛道下。",
        "track",
        "模拟资料库",
        "active",
        "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=900",
        null,
        List.of("Track", "Monza", "GT3"),
        Map.of("gameIds", List.of("game-acc", "game-iracing"), "country", "Italy", "lengthKm", 5.793, "layouts", List.of("GP"), "commonCars", List.of("GT3", "MX-5")),
        1
    ));
    save(content(
        "car-sim-gt3-296",
        "CAR",
        "Ferrari 296 GT3",
        "GT3 / ACC / LMU",
        "模拟车辆库用于连接游戏、赛道、调校、圈速和设备设置。",
        "car",
        "模拟资料库",
        "active",
        "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=900",
        null,
        List.of("Car", "GT3", "Ferrari"),
        Map.of("gameIds", List.of("game-acc", "game-lmu"), "className", "GT3", "drivetrain", "RWD", "assists", List.of("ABS", "TC")),
        1
    ));
    save(content(
        "setup-share-acc-monza-296",
        "SETUP_SHARE",
        "ACC Monza 296 GT3 稳定版调校",
        "进阶 / 1:47-1:49",
        "结构化调校分享不只是文字，保存游戏、赛道、车型、版本、字段和值。",
        "Setup",
        "玩家分享",
        "published",
        null,
        null,
        List.of("ACC", "Monza", "296 GT3", "Setup"),
        Map.of("gameId", "game-acc", "trackId", "track-sim-monza", "carId", "car-sim-gt3-296", "level", "进阶", "values", Map.of("rearWing", 7, "brakeBias", "54.8%", "tc1", 3, "abs", 4), "notes", List.of("优先稳定出弯", "路肩不要吃太深")),
        1
    ));
    save(content(
        "buying-guide-entry-direct-drive",
        "BUYING_GUIDE",
        "5000 元以内直驱入门怎么选",
        "预算 / 空间 / 噪音 / 平台",
        "买前咨询用结构化字段沉淀问题，避免社区变成重复问答。",
        "buying",
        "模拟资料库",
        "published",
        null,
        null,
        List.of("买前咨询", "直驱", "预算"),
        Map.of("budget", "3000-5000", "space", "桌面或小座舱", "noise", "低", "platform", "PC", "recommendations", List.of("Moza R5 Bundle", "Fanatec CSL DD", "二手 R9/R12")),
        1
    ));
    save(content(
        "second-hand-r12-sample",
        "SECOND_HAND",
        "Moza R12 二手交易样例",
        "上海 / 9 成新 / 可验货",
        "交易区先做内容结构，正式交易前需要风控、举报、黑名单和担保流程。",
        "base",
        "交易专区",
        "open",
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=900",
        null,
        List.of("二手", "Moza", "R12"),
        Map.of("equipmentId", "eq-r12", "price", "¥2980", "location", "上海", "condition", "9 成新", "status", "open", "checklist", List.of("发票", "序列号", "通电测试", "FFB 异响")),
        1
    ));
    save(content(
        "league-acc-wednesday",
        "LEAGUE",
        "周三 ACC GT3 联赛",
        "8 站赛季 / 新手组 + 进阶组",
        "线上联赛需要维护赛历、报名、分组、规则、积分和赛后战报。",
        "league",
        "模拟活动",
        "open",
        "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&q=80&w=900",
        null,
        List.of("ACC", "League", "GT3"),
        Map.of("gameId", "game-acc", "tracks", List.of("Monza", "Spa", "Suzuka"), "slots", 48, "joined", 31, "rules", List.of("强制进站", "禁用稳定辅助", "分组发车")),
        1
    ));
    save(content(
        "team-recruit-endurance",
        "TEAM_RECRUIT",
        "Intake Endurance 招募耐力车手",
        "iRacing / LMU / WEC",
        "车队招募需要车队主页、要求、常玩游戏、内部榜单和联系方式。",
        "team",
        "模拟社区",
        "open",
        "https://api.dicebear.com/8.x/shapes/svg?seed=IntakeEndurance",
        null,
        List.of("车队", "招募", "耐力"),
        Map.of("teamName", "Intake Endurance", "gameIds", List.of("game-iracing", "game-lmu"), "requirements", List.of("稳定完赛", "能语音沟通", "周末可训练"), "contact", "站内私信", "slots", 4),
        1
    ));
    save(content(
        "lap-challenge-acc-monza",
        "LAP_CHALLENGE",
        "每日热圈挑战：ACC Monza GT3",
        "固定游戏 + 赛道 + 车型",
        "每日挑战天然带讨论和回流，后台维护规则、筛选条件和榜单。",
        "challenge",
        "模拟活动",
        "open",
        "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&q=80&w=900",
        null,
        List.of("ACC", "Monza", "Lap Challenge"),
        Map.of("gameId", "game-acc", "track", "Monza", "carClass", "GT3", "assistRules", Map.of("idealLine", false, "stability", false), "leaderboard", List.of(Map.of("user", "RigLab_老高", "lap", "1:47.231"))),
        1
    ));
  }

  private ContentRecord content(String id, String kind, String title, String subtitle, String body, String category, String source, String status, String imageUrl, String seriesId, List<String> tags, Map<String, Object> data, int sortOrder) {
    ContentRecord record = new ContentRecord(id, kind, title);
    record.setSubtitle(subtitle);
    record.setBody(body);
    record.setCategory(category);
    record.setSource(source);
    record.setStatus(status);
    record.setImageUrl(imageUrl);
    record.setSeriesId(seriesId);
    record.setTags(String.join(", ", tags));
    record.setDataJson(toJson(data));
    record.setSortOrder(sortOrder);
    record.setCreatedAt(Instant.now());
    record.setUpdatedAt(Instant.now());
    return record;
  }

  private void save(ContentRecord record) {
    if (!contentRepository.existsById(record.getId())) {
      contentRepository.save(record);
    }
  }

  private String toJson(Map<String, Object> data) {
    try {
      return objectMapper.writeValueAsString(data);
    } catch (Exception exception) {
      return "{}";
    }
  }
}
