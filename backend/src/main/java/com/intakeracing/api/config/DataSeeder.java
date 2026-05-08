package com.intakeracing.api.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.intakeracing.api.domain.CommentRecord;
import com.intakeracing.api.domain.ContentRecord;
import com.intakeracing.api.domain.FeedbackRecord;
import com.intakeracing.api.domain.InteractionRecord;
import com.intakeracing.api.domain.NotificationRecord;
import com.intakeracing.api.domain.UserProfileRecord;
import com.intakeracing.api.repository.CommentRepository;
import com.intakeracing.api.repository.ContentRepository;
import com.intakeracing.api.repository.FeedbackRepository;
import com.intakeracing.api.repository.InteractionRepository;
import com.intakeracing.api.repository.NotificationRepository;
import com.intakeracing.api.repository.UserProfileRepository;
import com.intakeracing.api.service.JsonSupport;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(10)
public class DataSeeder implements CommandLineRunner {
  private final ContentRepository contentRepository;
  private final UserProfileRepository userRepository;
  private final InteractionRepository interactionRepository;
  private final CommentRepository commentRepository;
  private final FeedbackRepository feedbackRepository;
  private final NotificationRepository notificationRepository;
  private final ObjectMapper objectMapper;
  private final JsonSupport json;

  public DataSeeder(
      ContentRepository contentRepository,
      UserProfileRepository userRepository,
      InteractionRepository interactionRepository,
      CommentRepository commentRepository,
      FeedbackRepository feedbackRepository,
      NotificationRepository notificationRepository,
      ObjectMapper objectMapper,
      JsonSupport json
  ) {
    this.contentRepository = contentRepository;
    this.userRepository = userRepository;
    this.interactionRepository = interactionRepository;
    this.commentRepository = commentRepository;
    this.feedbackRepository = feedbackRepository;
    this.notificationRepository = notificationRepository;
    this.objectMapper = objectMapper;
    this.json = json;
  }

  @Override
  public void run(String... args) {
    seedUser();
    seedContent();
    seedFeedback();
    seedNotifications();
    seedComments();
    seedInteractions();
  }

  private void seedUser() {
    UserProfileRecord user = new UserProfileRecord("demo-user");
    user.setName("Aiboo Racing");
    user.setHandle("@aiboo_racing");
    user.setAvatar("https://api.dicebear.com/8.x/avataaars/svg?seed=AibooRacing");
    user.setBio("周末跑 ACC，平时研究赛车新闻、设备参数和 F1 策略。");
    user.setTeam("Intake Garage");
    user.setLevel("模拟车手 Lv.18");
    user.setBestLap("ACC / Monza GT3 / 1:47.8");
    user.setFocusEntityId("team-ferrari");
    user.setFavoriteGamesJson(json.toJson(List.of("ACC", "iRacing", "EA WRC")));
    user.setRigJson(json.toJson(List.of("Moza R12", "Simagic P1000", "34 寸带鱼屏", "GT Omega ART")));
    user.setUpdatedAt(Instant.now());
    userRepository.save(user);
  }

  private void seedContent() {
    save(content("series-f1", "SERIES", "Formula 1", "F1 / 2026 赛季", "最高级别方程式赛事，覆盖练习、排位、冲刺、正赛、积分和实时文字直播。", "赛事", "F1", "active", null, "f1", List.of("F1", "Formula 1"), Map.of("logo", "F1", "description", "练习赛、排位赛、冲刺赛、正赛、积分榜和实时文字直播。"), 1));
    save(content("series-wec", "SERIES", "WEC", "世界耐力锦标赛", "Hypercar 与 LMGT3 组成的耐力体系，强调车队策略、分组排名和车手轮换。", "赛事", "WEC", "active", null, "wec", List.of("WEC", "Hypercar", "GT3"), Map.of("logo", "WEC", "description", "耐力赛、分组排名、车队策略和多车手阵容。"), 2));
    save(content("series-motogp", "SERIES", "MotoGP", "两轮顶级赛事", "覆盖练习、排位、冲刺赛、正赛、车手资料和车手评分。", "赛事", "MotoGP", "active", null, "motogp", List.of("MotoGP", "两轮"), Map.of("logo", "MGP", "description", "练习、排位、冲刺赛、正赛和车手评分。"), 3));

    save(content("team-ferrari", "ENTITY", "Scuderia Ferrari", "F1 / 车队", "法拉利车队新闻、社区讨论和赛事动态。", "TEAM", "资料库", "active", "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=600", "f1", List.of("Ferrari", "F1", "车队"), Map.of("color", "#E11D48", "country", "Italy", "championships", 16, "drivers", List.of("Charles Leclerc", "Lewis Hamilton")), 1));
    save(content("driver-leclerc", "ENTITY", "Charles Leclerc", "F1 / 车手", "法拉利车手，擅长排位和街道赛。", "DRIVER", "资料库", "active", "https://api.dicebear.com/8.x/avataaars/svg?seed=CharlesLeclerc", "f1", List.of("Leclerc", "Ferrari", "F1"), Map.of("number", 16, "nationality", "Monaco", "team", "Scuderia Ferrari"), 2));
    save(content("driver-verstappen", "ENTITY", "Max Verstappen", "F1 / 车手", "红牛车手，长期保持高稳定性。", "DRIVER", "资料库", "active", "https://api.dicebear.com/8.x/avataaars/svg?seed=MaxVerstappen", "f1", List.of("Verstappen", "Red Bull", "F1"), Map.of("number", 1, "nationality", "Netherlands", "team", "Red Bull Racing"), 3));

    save(content("news-ferrari-monza", "NEWS", "围场焦点：法拉利主场胜利后，争冠节奏重新打开", "新闻中心 / 刚刚", "法拉利在蒙扎主场拿下关键胜利后，争冠节奏重新打开。", "深度分析", "新闻中心", "published", "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=900", "f1", List.of("F1", "Ferrari", "Monza"), Map.of("shareTargets", List.of("Facebook", "X", "WhatsApp", "LinkedIn", "Pinterest", "Viber"), "related", List.of("race-f1-italy", "team-ferrari")), 1));
    save(content("news-moza-r5", "NEWS", "Moza R5 升级包发布：支持全新力反馈算法", "模拟赛车周刊 / 1 小时前", "Moza 发布 R5 升级包，优化入门直驱的路感和细节反馈。", "设备资讯", "模拟赛车周刊", "published", "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=900", null, List.of("Moza", "模拟", "设备"), Map.of("relatedEquipment", "eq-r12", "correctionEnabled", true), 2));
    save(content("news-wec-guide", "NEWS", "WEC 新手指南：Hypercar、GT3 和分组排名到底怎么看？", "耐力频道 / 今天", "解释 WEC 分组、驾驶时间、黄旗与安全车规则。", "新手村", "耐力频道", "published", "https://images.unsplash.com/photo-1547915707-146aa238805f?auto=format&fit=crop&q=80&w=900", "wec", List.of("WEC", "Hypercar", "GT3"), Map.of("guide", true), 3));

    save(content("race-f1-italy", "RACE", "F1 意大利大奖赛", "Monza / 2026-09-06", "蒙扎高速赛道，低阻设定和尾流非常关键。", "Grand Prix", "F1", "LIVE", "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=900", "f1", List.of("F1", "Monza", "Live"), Map.of(
        "circuit", "Autodromo Nazionale Monza",
        "date", "2026-09-06",
        "sessions", List.of(
            Map.of("name", "FP1", "time", "周五 19:30", "status", "FINISHED"),
            Map.of("name", "排位赛", "time", "周六 22:00", "status", "FINISHED"),
            Map.of("name", "正赛", "time", "周日 21:00", "status", "LIVE", "laps", "42/53")
        ),
        "live", Map.of("lap", "42/53", "leader", "Lando Norris", "gap", "+1.248s"),
        "results", List.of(
            Map.of("pos", 1, "driver", "Lando Norris", "team", "McLaren", "time", "1:18:02.431", "points", 25),
            Map.of("pos", 2, "driver", "Charles Leclerc", "team", "Ferrari", "time", "+1.248s", "points", 18)
        )
    ), 1));
    save(content("race-f1-singapore", "RACE", "F1 新加坡大奖赛", "Marina Bay / 2026-09-20", "夜赛、安全车和轮胎温度是关键。", "Grand Prix", "F1", "UPCOMING", "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&q=80&w=900", "f1", List.of("F1", "Singapore"), Map.of("circuit", "Marina Bay Street Circuit", "date", "2026-09-20", "countdown", "4 天 6 小时"), 2));

    save(content("post-r12-r16", "POST", "Moza R12 和 R16 手感差异真的那么大吗？", "模拟玩家零点 / 2 小时前", "最近想升级基座，目前在犹豫是直接上 16Nm 还是 12Nm 就够了，主要跑 ACC。", "求推荐", "社区", "published", "https://api.dicebear.com/8.x/avataaars/svg?seed=midnight-driver", null, List.of("Moza", "基座", "预算"), Map.of("author", "模拟玩家零点", "likes", 42, "structuredTags", List.of("PC", "预算 5000")), 1));
    save(content("post-acc-night-race", "POST", "ACC 蒙扎夜赛招募：新手组和进阶组分开跑", "Intake 联赛组 / 今天", "今晚 20:30 开练习房，正赛 22:00 发车。", "联赛招募", "社区", "published", "https://api.dicebear.com/8.x/avataaars/svg?seed=intake-league", null, List.of("ACC", "联赛", "Monza"), Map.of("author", "Intake 联赛组", "attachments", 1), 2));

    save(content("eq-r12", "EQUIPMENT", "Moza R12 直驱基座", "模拟 / 设备库 / 12Nm / PC", "适合进阶 PC 玩家，体积和扭矩比较均衡。", "base", "Moza", "active", "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=700", null, List.of("Moza", "直驱", "方向盘基座"), Map.of("brand", "Moza", "price", "¥3999", "platform", "PC", "specs", Map.of("扭矩", "12Nm", "结构", "直驱", "材质", "航空级铝合金", "兼容", "PC"), "correctionEnabled", true), 1));
    save(content("eq-p1000", "EQUIPMENT", "Simagic P1000 踏板", "模拟 / 设备库 / 称重踏板", "适合优先提升刹车控制的玩家。", "pedals", "Simagic", "active", "https://images.unsplash.com/photo-1614200179396-2bdb77ebf81b?auto=format&fit=crop&q=80&w=700", null, List.of("Simagic", "踏板", "称重"), Map.of("brand", "Simagic", "price", "¥2899", "platform", "PC", "specs", Map.of("传感", "称重", "结构", "液压可选", "兼容", "PC")), 2));
    save(content("game-acc", "GAME", "ACC", "GT3 / GT4 模拟赛车", "围绕 GT3 设置、联机、LFM、复盘和联赛沉淀内容。", "game", "模拟", "active", "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&q=80&w=900", null, List.of("ACC", "GT3", "Setup"), Map.of("tabs", List.of("新手", "设置", "MOD", "联机", "问题反馈"), "servers", List.of("LFM 排位入口", "社区 GT3 夜赛")), 1));
    save(content("game-iracing", "GAME", "iRacing", "Rookie / IMSA / 耐力赛", "适合认真跑排位、联赛和耐力赛的玩家。", "game", "模拟", "active", "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=900", null, List.of("iRacing", "Rating", "IMSA"), Map.of("tabs", List.of("新手", "设置", "联机", "问题反馈"), "servers", List.of("Rookie Mazda", "IMSA 周末练习")), 2));
    save(content("sim-activity-acc-night", "SIM_ACTIVITY", "社区 GT3 夜赛", "ACC / Monza / 20:30 发车", "新手组和进阶组分开跑，赛后生成战报。", "league", "模拟活动", "open", "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=700", null, List.of("ACC", "Monza", "联赛"), Map.of("slots", 48, "joined", 31), 1));
  }

  private void seedFeedback() {
    feedback("fb-global-search", "增加全局搜索：同时搜索新闻、赛事、车手、车队和设备", "内容越来越多，用户需要一个稳定入口。", "功能建议", "全局导航", "shipped", 128, "已加入顶部搜索入口，后续会接真实搜索索引。");
    feedback("fb-saved-center", "收藏以后要有统一查看入口，并支持类型筛选", "新闻、帖子、赛事、设备都能收藏，需要一个收藏中心。", "体验优化", "个人主页", "building", 96, "个人主页已经承接收藏列表，本轮补充类型筛选和内容详情。");
    feedback("fb-gear-correction", "设备参数页需要纠错入口", "模拟设备更新很快，用户纠错会比官方维护更及时。", "内容纠错", "模拟 / 设备库", "reviewing", 76, "先在反馈中心沉淀内容纠错，后续每个设备详情页直接挂纠错按钮。");
  }

  private void seedNotifications() {
    notification("n-race-live", "意大利大奖赛正在进行", "第 42 圈，Live Text 已更新。", "race", false);
    notification("n-focus-ferrari", "主关注情报更新", "Scuderia Ferrari 新增 2 条新闻和 1 条社区热帖。", "focus", false);
    notification("n-community-reply", "社区有人回复你", "RigLab_老高 回复了你的设备咨询。", "community", true);
  }

  private void seedComments() {
    comment("POST", "post-r12-r16", "RigLab_老高", "设备玩家", "如果桌面固定不够硬，R12 反而更舒服，先把踏板和座舱稳定性做好。", 36);
    comment("NEWS", "news-ferrari-monza", "DataDelta", "数据党", "法拉利主场节奏变化很明显，尤其直道尾流收益。", 18);
    comment("FEEDBACK", "fb-global-search", "Intake 产品组", "官方", "搜索会继续接入真实后端索引和用户历史。", 22);
  }

  private void seedInteractions() {
    interaction("SAVE", "EQUIPMENT", "eq-r12", "Moza R12 直驱基座", "设备库 / 12Nm / PC");
    interaction("SAVE", "RACE", "race-f1-italy", "F1 意大利大奖赛", "赛事 / Live Text");
    interaction("SAVE", "NEWS", "news-ferrari-monza", "围场焦点：法拉利主场胜利后，争冠节奏重新打开", "新闻中心 / 刚刚");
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
    contentRepository.save(record);
  }

  private void feedback(String id, String title, String detail, String category, String module, String status, int votes, String reply) {
    FeedbackRecord record = new FeedbackRecord();
    record.setId(id);
    record.setTitle(title);
    record.setDetail(detail);
    record.setCategory(category);
    record.setModule(module);
    record.setStatus(status);
    record.setVotes(votes);
    record.setComments(1);
    record.setAuthor("社区用户");
    record.setTags("搜索, 体验优化, 共创");
    record.setOfficialReply(reply);
    record.setCreatedAt(Instant.now());
    record.setUpdatedAt(Instant.now());
    feedbackRepository.save(record);
  }

  private void notification(String id, String title, String message, String type, boolean read) {
    NotificationRecord record = new NotificationRecord();
    record.setId(id);
    record.setUserId("demo-user");
    record.setTitle(title);
    record.setMessage(message);
    record.setType(type);
    record.setRead(read);
    record.setCreatedAt(Instant.now());
    notificationRepository.save(record);
  }

  private void comment(String targetType, String targetId, String userName, String role, String text, int likes) {
    CommentRecord record = new CommentRecord();
    record.setId("c-" + targetType.toLowerCase() + "-" + targetId + "-" + likes);
    record.setTargetType(targetType);
    record.setTargetId(targetId);
    record.setUserId("seed-user");
    record.setUserName(userName);
    record.setAvatar("https://api.dicebear.com/8.x/avataaars/svg?seed=" + userName);
    record.setRole(role);
    record.setText(text);
    record.setLikes(likes);
    record.setCreatedAt(Instant.now());
    commentRepository.save(record);
  }

  private void interaction(String action, String targetType, String targetId, String label, String meta) {
    InteractionRecord record = new InteractionRecord(action.toLowerCase() + "-" + targetId, "demo-user", action, targetType, targetId);
    record.setLabel(label);
    record.setMeta(meta);
    record.setCreatedAt(Instant.now());
    interactionRepository.save(record);
  }

  private String toJson(Map<String, Object> data) {
    try {
      return objectMapper.writeValueAsString(data);
    } catch (Exception exception) {
      return "{}";
    }
  }
}
