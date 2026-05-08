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
@Order(20)
public class FeatureDataSeeder implements CommandLineRunner {
  private final ContentRepository contentRepository;
  private final ObjectMapper objectMapper;

  public FeatureDataSeeder(ContentRepository contentRepository, ObjectMapper objectMapper) {
    this.contentRepository = contentRepository;
    this.objectMapper = objectMapper;
  }

  @Override
  public void run(String... args) {
    seedMotorsportSeries();
    seedMotorsportFeatureContent();
    seedSimFeatureContent();
    seedCatalogMasterData();
  }

  private void seedMotorsportSeries() {
    save(content("series-nascar", "SERIES", "NASCAR", "Cup Series / Oval & Road", "覆盖赛程、排位、正赛结果、车手积分、车队动态和实时文字直播。", "赛事", "NASCAR", "active", null, "nascar", List.of("NASCAR", "Cup Series"), Map.of("logo", "NASCAR", "modules", modules()), 10));
    save(content("series-indycar", "SERIES", "IndyCar", "美国方程式 / Indy 500", "覆盖街道赛、椭圆赛、Indy 500、车手资料和比赛结果。", "赛事", "IndyCar", "active", null, "indycar", List.of("IndyCar", "Indy 500"), Map.of("logo", "INDY", "modules", modules()), 11));
    save(content("series-imsa", "SERIES", "IMSA", "北美耐力 / GTP & GTD", "覆盖耐力赛、分组积分、车队阵容、维修站和轮胎历史。", "赛事", "IMSA", "active", null, "imsa", List.of("IMSA", "GTP", "GTD"), Map.of("logo", "IMSA", "modules", modules()), 12));
    save(content("series-formula-e", "SERIES", "Formula E", "电动方程式", "覆盖 E-Prix、Attack Mode、能量策略、车手积分和车队积分。", "赛事", "Formula E", "active", null, "formula-e", List.of("Formula E", "Electric"), Map.of("logo", "FE", "modules", modules()), 13));
    save(content("series-wrc", "SERIES", "WRC", "世界拉力锦标赛", "覆盖赛段成绩、总成绩、轮胎选择、维修区动态和车手评分。", "赛事", "WRC", "active", null, "wrc", List.of("WRC", "Rally"), Map.of("logo", "WRC", "modules", modules()), 14));
    save(content("series-f2", "SERIES", "Formula 2", "F1 青训主线", "覆盖练习、排位、冲刺赛、正赛、积分榜和车手资料。", "赛事", "F2", "active", null, "f2", List.of("F2", "Junior"), Map.of("logo", "F2", "modules", modules()), 15));
    save(content("series-f3", "SERIES", "Formula 3", "青年方程式", "覆盖赛程、积分、车手资料和赛后总结。", "赛事", "F3", "active", null, "f3", List.of("F3", "Junior"), Map.of("logo", "F3", "modules", modules()), 16));
    save(content("series-dtm", "SERIES", "DTM", "GT3 Sprint", "覆盖 GT3 冲刺赛、车队资料、排位和正赛结果。", "赛事", "DTM", "active", null, "dtm", List.of("DTM", "GT3"), Map.of("logo", "DTM", "modules", modules()), 17));
    save(content("series-supercars", "SERIES", "Supercars", "澳洲房车赛", "覆盖赛历、车手积分、车队积分、赛后总结和图片库。", "赛事", "Supercars", "active", null, "supercars", List.of("Supercars", "Touring Cars"), Map.of("logo", "SC", "modules", modules()), 18));
  }

  private void seedMotorsportFeatureContent() {
    save(content("standing-f1-2026-drivers", "STANDING", "F1 2026 车手积分榜", "Drivers Standings", "年度车手积分，支持按年份和赛事系列查询。", "DRIVERS", "F1", "published", null, "f1", List.of("F1", "Standings", "Drivers"), Map.of(
        "year", 2026,
        "rows", List.of(
            Map.of("position", 1, "driver", "Lando Norris", "team", "McLaren", "points", 196, "wins", 4, "podiums", 8),
            Map.of("position", 2, "driver", "Charles Leclerc", "team", "Ferrari", "points", 181, "wins", 3, "podiums", 7),
            Map.of("position", 3, "driver", "Max Verstappen", "team", "Red Bull Racing", "points", 174, "wins", 3, "podiums", 6)
        )
    ), 1));
    save(content("standing-f1-2026-teams", "STANDING", "F1 2026 车队积分榜", "Teams Standings", "年度车队积分，支持 Drivers / Teams 切换。", "TEAMS", "F1", "published", null, "f1", List.of("F1", "Standings", "Teams"), Map.of(
        "year", 2026,
        "rows", List.of(
            Map.of("position", 1, "team", "Ferrari", "points", 332, "wins", 4),
            Map.of("position", 2, "team", "McLaren", "points", 318, "wins", 4),
            Map.of("position", 3, "team", "Red Bull Racing", "points", 284, "wins", 3)
        )
    ), 2));

    save(content("live-race-f1-italy", "LIVE_TEXT", "F1 意大利大奖赛 Live Text", "逐圈文字更新", "事故、进站、超车、赛会调查和无线电摘录会进入这条直播流。", "LIVE", "F1", "LIVE", null, "race-f1-italy", List.of("F1", "Live Text", "Monza"), Map.of(
        "updates", List.of(
            Map.of("lap", 42, "time", "21:47", "type", "pit", "text", "Leclerc 完成第二次进站，换上 Medium，出站后位于 P2。"),
            Map.of("lap", 41, "time", "21:45", "type", "overtake", "text", "Norris 在一号弯外线守住位置，领先差距扩大到 1.2 秒。"),
            Map.of("lap", 39, "time", "21:41", "type", "radio", "text", "Ferrari 无线电提示 Leclerc 管理左前胎温。")
        )
    ), 1));

    save(content("media-f1-monza-gallery", "MEDIA", "Monza 周日图片库", "Photo Gallery / 64 张", "包含发车、维修站、颁奖台和车迷区高清图片。", "GALLERY", "F1", "published", "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=900", "f1", List.of("F1", "Gallery", "Monza"), Map.of("photoCount", 64, "event", "Italian GP"), 1));
    save(content("media-f1-miami-video", "MEDIA", "Miami GP 赛后采访合集", "Video / 12 分钟", "车手、车队负责人和技术总监赛后采访。", "VIDEO", "F1", "published", "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=900", "f1", List.of("F1", "Video", "Interview"), Map.of("duration", "12:04", "filters", List.of("Driver", "Team", "Event", "Date")), 2));

    save(content("race-nascar-daytona", "RACE", "NASCAR Daytona 500", "Daytona / 2026-02-15", "椭圆赛季揭幕战，支持排位、正赛、最快圈和事故时间线。", "Cup Series", "NASCAR", "UPCOMING", "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&q=80&w=900", "nascar", List.of("NASCAR", "Daytona"), Map.of("circuit", "Daytona International Speedway", "date", "2026-02-15", "countdown", "赛前 101 天"), 1));
    save(content("race-wec-le-mans", "RACE", "WEC 勒芒 24 小时", "Le Mans / 2026-06-13", "耐力赛核心入口，支持分组排名、维修站、轮胎历史和车手轮换。", "Endurance", "WEC", "UPCOMING", "https://images.unsplash.com/photo-1547915707-146aa238805f?auto=format&fit=crop&q=80&w=900", "wec", List.of("WEC", "Le Mans"), Map.of("circuit", "Circuit de la Sarthe", "date", "2026-06-13", "classes", List.of("Hypercar", "LMGT3")), 2));
    save(content("race-motogp-qatar", "RACE", "MotoGP 卡塔尔大奖赛", "Lusail / 2026-03-29", "两轮赛季早期关键站，支持冲刺赛和正赛结果。", "Grand Prix", "MotoGP", "UPCOMING", "https://images.unsplash.com/photo-1558980394-4c7c9299fe96?auto=format&fit=crop&q=80&w=900", "motogp", List.of("MotoGP", "Qatar"), Map.of("circuit", "Lusail International Circuit", "date", "2026-03-29"), 3));
  }

  private void seedSimFeatureContent() {
    save(content("setup-acc-entry-ffb", "SETUP_TEMPLATE", "ACC 入门 FFB 模板", "入门 / GT3 / 直驱 8-12Nm", "适合新手先获得稳定、可读的路感，再逐步增加细节。", "FFB", "模拟设置库", "published", null, null, List.of("ACC", "FFB", "入门"), Map.of("gameId", "game-acc", "level", "入门", "values", Map.of("gain", "62%", "minimumForce", "0%", "dynamicDamping", "100%", "roadEffects", "8%")), 1));
    save(content("setup-iracing-rookie", "SETUP_TEMPLATE", "iRacing Rookie 稳定预设", "入门 / Mazda MX-5", "适合 Rookie 阶段练习刹车释放和出弯油门。", "Setup", "模拟设置库", "published", null, null, List.of("iRacing", "MX-5", "入门"), Map.of("gameId", "game-iracing", "level", "入门", "car", "Mazda MX-5"), 2));

    save(content("compat-moza-r12-acc", "COMPATIBILITY", "Moza R12 / ACC 兼容性", "PC / 原生支持", "支持 Moza Pit House 和 ACC，建议关闭重复阻尼。", "base", "兼容性数据库", "verified", null, null, List.of("Moza", "ACC", "兼容性"), Map.of("equipmentId", "eq-r12", "gameId", "game-acc", "platform", "PC", "status", "正常可用", "notes", "需要校准方向盘角度。"), 1));
    save(content("compat-p1000-iracing", "COMPATIBILITY", "Simagic P1000 / iRacing 兼容性", "PC / 原生支持", "支持 Load Cell 标定，适合长距离稳定刹车。", "pedals", "兼容性数据库", "verified", null, null, List.of("Simagic", "iRacing", "兼容性"), Map.of("equipmentId", "eq-p1000", "gameId", "game-iracing", "platform", "PC", "status", "正常可用"), 2));

    save(content("rig-showcase-compact", "RIG_SHOWCASE", "小空间直驱 Rig 方案", "1.4m x 0.6m / 可折叠显示器支架", "面向公寓玩家的低噪音、低占地装机展示。", "装机秀", "模拟社区", "published", "https://images.unsplash.com/photo-1614200179396-2bdb77ebf81b?auto=format&fit=crop&q=80&w=900", null, List.of("Rig", "小空间", "直驱"), Map.of("owner", "RigLab_老高", "parts", List.of("Moza R12", "Simagic P1000", "34 寸带鱼屏"), "budget", "¥12000-15000"), 1));
    save(content("sim-activity-daily-challenge", "SIM_ACTIVITY", "每日热圈挑战：ACC Monza GT3", "今日 20:00 截止", "固定游戏、赛道和车型，提交圈速后进入社区讨论。", "challenge", "模拟活动", "open", "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&q=80&w=900", null, List.of("ACC", "Monza", "圈速挑战"), Map.of("gameId", "game-acc", "track", "Monza", "carClass", "GT3", "entries", 86), 0));
    save(content("sim-activity-team-recruit", "SIM_ACTIVITY", "周末耐力车队招募", "iRacing / IMSA / 3 小时", "车队系统、内部排行榜和约赛可以从这里进入。", "team", "模拟活动", "open", "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=900", null, List.of("iRacing", "车队", "招募"), Map.of("gameId", "game-iracing", "slots", 12, "joined", 7), 1));
  }

  private void seedCatalogMasterData() {
    save(content("circuit-monza", "CIRCUIT", "Autodromo Nazionale Monza", "Italy / 5.793 km / 11 corners", "高速低阻赛道，适合维护赛道长度、弯角、圈数、DRS 区和历史纪录。", "permanent", "F1", "active", "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=900", "f1", List.of("Monza", "Italy", "Circuit"), Map.of("country", "Italy", "lengthKm", 5.793, "corners", 11, "raceLaps", 53, "lapRecord", "1:21.046", "drsZones", 2), 1));
    save(content("circuit-marina-bay", "CIRCUIT", "Marina Bay Street Circuit", "Singapore / 4.940 km / 19 corners", "夜赛街道赛道，适合维护温度、湿度、安全车概率和本地时间。", "street", "F1", "active", "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&q=80&w=900", "f1", List.of("Singapore", "Night Race", "Circuit"), Map.of("country", "Singapore", "lengthKm", 4.940, "corners", 19, "raceLaps", 62, "safetyCarChance", "high"), 2));

    save(content("team-mclaren", "TEAM", "McLaren Formula 1 Team", "Woking / United Kingdom", "车队资料库用于维护队标、车手阵容、赛车型号、引擎、总部、冠军数和社媒入口。", "F1", "Team Directory", "active", "https://images.unsplash.com/photo-1624396115567-33621980d28d?auto=format&fit=crop&q=80&w=900", "f1", List.of("McLaren", "F1", "Team"), Map.of("country", "United Kingdom", "base", "Woking", "drivers", List.of("Lando Norris", "Oscar Piastri"), "car", "MCL39", "engine", "Mercedes", "color", "#FF8700"), 3));
    save(content("team-redbull", "TEAM", "Oracle Red Bull Racing", "Milton Keynes / United Kingdom", "车队资料库用于维护车队介绍、人员阵容、历史成绩和主关注展示信息。", "F1", "Team Directory", "active", "https://images.unsplash.com/photo-1533130061792-64b345e4a833?auto=format&fit=crop&q=80&w=900", "f1", List.of("Red Bull", "F1", "Team"), Map.of("country", "United Kingdom", "base", "Milton Keynes", "drivers", List.of("Max Verstappen", "Yuki Tsunoda"), "car", "RB22", "engine", "Honda RBPT", "color", "#0600EF"), 4));

    save(content("driver-norris", "DRIVER", "Lando Norris", "McLaren / #4 / United Kingdom", "车手资料库用于维护头像、号码、国籍、生日、所属车队、合同、积分和评分。", "F1", "Driver Directory", "active", "https://api.dicebear.com/8.x/personas/svg?seed=LandoNorris", "f1", List.of("Norris", "McLaren", "Driver"), Map.of("number", 4, "country", "United Kingdom", "team", "McLaren", "dateOfBirth", "1999-11-13"), 5));
    save(content("driver-piastri", "DRIVER", "Oscar Piastri", "McLaren / #81 / Australia", "车手资料库用于维护车手基础信息、近况、积分、照片和关联新闻。", "F1", "Driver Directory", "active", "https://api.dicebear.com/8.x/personas/svg?seed=OscarPiastri", "f1", List.of("Piastri", "McLaren", "Driver"), Map.of("number", 81, "country", "Australia", "team", "McLaren", "dateOfBirth", "2001-04-06"), 6));

    save(content("eq-type-wheel-base", "EQUIPMENT_TYPE", "方向盘基座", "直驱 / 皮带 / 齿轮", "维护设备类型说明、关键参数字段、筛选项和购买建议。", "control", "模拟资料库", "active", null, null, List.of("设备类型", "基座"), Map.of("specFields", List.of("扭矩", "结构", "平台", "快拆", "尺寸", "重量"), "buyerQuestions", List.of("桌面还是座舱", "预算", "噪音", "平台")), 1));
    save(content("eq-type-pedals", "EQUIPMENT_TYPE", "踏板", "电位器 / 霍尔 / 称重 / 液压", "维护踏板类型、刹车结构、离合器、可调范围和兼容平台。", "control", "模拟资料库", "active", null, null, List.of("设备类型", "踏板"), Map.of("specFields", List.of("刹车传感", "油门传感", "离合器", "阻尼", "平台"), "buyerQuestions", List.of("是否需要 Load Cell", "地面固定", "噪音")), 2));
    save(content("eq-type-cockpit", "EQUIPMENT_TYPE", "座舱与支架", "铝型材 / 管架 / 折叠架", "维护空间、稳定性、显示器支架、座椅和升级路线。", "rig", "模拟资料库", "active", null, null, List.of("设备类型", "座舱"), Map.of("specFields", List.of("占地", "材质", "承重", "显示器支架", "座椅"), "buyerQuestions", List.of("空间", "稳定性", "收纳")), 3));

    save(content("brand-moza", "EQUIPMENT_BRAND", "Moza Racing", "直驱基座 / 方向盘 / 踏板", "品牌库用于维护官网、产品线、售后区域、价格段和推荐人群。", "brand", "模拟资料库", "active", "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=900", null, List.of("品牌", "Moza"), Map.of("country", "China", "productLines", List.of("R3", "R5", "R9", "R12", "R16", "R21"), "priceBand", "入门到进阶"), 1));
    save(content("brand-simagic", "EQUIPMENT_BRAND", "Simagic", "直驱基座 / 踏板 / 方向盘", "品牌库用于维护产品线、生态兼容、售后和适合人群。", "brand", "模拟资料库", "active", "https://images.unsplash.com/photo-1614200179396-2bdb77ebf81b?auto=format&fit=crop&q=80&w=900", null, List.of("品牌", "Simagic"), Map.of("country", "China", "productLines", List.of("Alpha Mini", "Alpha", "P1000", "P2000"), "priceBand", "进阶到高端"), 2));

    save(content("game-category-gt", "GAME_CATEGORY", "GT 赛车", "ACC / iRacing GT3 / LMU GT3", "维护游戏分类、典型玩法、新手门槛、常用设备和社区内容结构。", "game-category", "模拟资料库", "active", null, null, List.of("游戏分类", "GT3"), Map.of("commonTags", List.of("GT3", "调校", "联赛", "LFM"), "recommendedDevices", List.of("直驱基座", "称重踏板")), 1));
    save(content("game-category-rally", "GAME_CATEGORY", "拉力与越野", "EA WRC / DiRT Rally / RBR", "维护拉力游戏分类、手刹、序列档、赛段复盘和设置模板。", "game-category", "模拟资料库", "active", null, null, List.of("游戏分类", "WRC"), Map.of("commonTags", List.of("拉力", "手刹", "序列档", "赛段"), "recommendedDevices", List.of("手刹", "排挡", "圆盘方向盘")), 2));
  }

  private List<String> modules() {
    return List.of("新闻", "赛程", "结果", "积分榜", "Live Text", "视频", "图片库", "车手/车队资料", "车手评分");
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
