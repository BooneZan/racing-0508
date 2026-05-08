package com.intakeracing.api;

import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:intake-racing-test;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1",
    "spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
class BackendSmokeTest {
  @Autowired
  private MockMvc mockMvc;

  @Test
  void homeAndMotorsportEndpointsReturnAppData() throws Exception {
    mockMvc.perform(get("/api/home"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.carousel", hasSize(greaterThan(0))))
        .andExpect(jsonPath("$.raceSpotlight.mode", notNullValue()));

    mockMvc.perform(get("/api/motorsport/series"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(greaterThan(5))));

    mockMvc.perform(get("/api/motorsport/series/f1/standings").param("type", "DRIVERS"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].kind").value("STANDING"));

    mockMvc.perform(get("/api/motorsport/races/race-f1-italy/live"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.race.id").value("race-f1-italy"))
        .andExpect(jsonPath("$.updates", hasSize(greaterThan(0))));

    mockMvc.perform(get("/api/news"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].title").value("围场焦点：法拉利主场胜利后，争冠节奏重新打开"));
  }

  @Test
  void simEndpointsCoverEquipmentComparisonAndCorrections() throws Exception {
    mockMvc.perform(get("/api/sim/hub"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.equipmentCategories", hasSize(greaterThan(0))))
        .andExpect(jsonPath("$.games", hasSize(greaterThan(0))));

    mockMvc.perform(get("/api/sim/equipment/compare").param("ids", "eq-r12,eq-p1000"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(2)))
        .andExpect(jsonPath("$[0].title").value("Moza R12 直驱基座"));

    mockMvc.perform(post("/api/sim/equipment/eq-r12/corrections")
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "title": "R12 参数纠错",
                  "detail": "页面上的兼容平台需要补充 Xbox 说明。",
                  "field": "兼容平台"
                }
                """))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.category").value("内容纠错"));
  }

  @Test
  void communityProfileAndRatingFlowsWork() throws Exception {
    mockMvc.perform(post("/api/community/posts")
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "kind": "POST",
                  "title": "测试发帖：刹车曲线怎么调",
                  "body": "想找一个适合 ACC 新手的踏板曲线。",
                  "category": "设置分享",
                  "tags": ["ACC", "踏板", "新手"]
                }
                """))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.kind").value("POST"));

    mockMvc.perform(post("/api/community/posts/post-r12-r16/comments")
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "targetType": "POST",
                  "targetId": "post-r12-r16",
                  "text": "这个问题很适合做成设备对比入口。",
                  "role": "模拟玩家"
                }
                """))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.targetId").value("post-r12-r16"));

    mockMvc.perform(get("/api/me/saved/content"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$", hasSize(greaterThan(0))));

    mockMvc.perform(post("/api/motorsport/races/race-f1-italy/driver-ratings")
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "driverId": "driver-leclerc",
                  "driverName": "Charles Leclerc",
                  "score": 9,
                  "note": "主场节奏很稳定"
                }
                """))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.leaderboard", hasSize(1)));
  }
}
