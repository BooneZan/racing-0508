package com.intakeracing.api.controller;

import com.intakeracing.api.dto.ContentDto;
import com.intakeracing.api.dto.EquipmentCorrectionRequest;
import com.intakeracing.api.dto.FeedbackDto;
import com.intakeracing.api.service.SimService;
import com.intakeracing.api.service.UserContext;
import jakarta.validation.Valid;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sim")
public class SimController {
  private final SimService simService;
  private final UserContext userContext;

  public SimController(SimService simService, UserContext userContext) {
    this.simService = simService;
    this.userContext = userContext;
  }

  @GetMapping("/hub")
  public Map<String, Object> hub() {
    return simService.hub();
  }

  @GetMapping("/equipment/categories")
  public List<Map<String, Object>> equipmentCategories() {
    return simService.equipmentCategories();
  }

  @GetMapping("/equipment/types")
  public List<ContentDto> equipmentTypes() {
    return simService.equipmentTypes();
  }

  @GetMapping("/equipment/brands")
  public List<Map<String, Object>> equipmentBrands() {
    return simService.equipmentBrands();
  }

  @GetMapping("/equipment/brand-directory")
  public List<ContentDto> brandDirectory() {
    return simService.brandDirectory();
  }

  @GetMapping("/equipment")
  public List<ContentDto> equipment(@RequestParam(required = false) String type, @RequestParam(required = false) String brand) {
    return simService.equipment(type, brand);
  }

  @GetMapping("/equipment/{id}")
  public ContentDto equipmentDetail(@PathVariable String id) {
    return simService.detail(id);
  }

  @GetMapping("/equipment/compare")
  public List<ContentDto> compare(@RequestParam String ids) {
    return simService.compareEquipment(Arrays.asList(ids.split(",")));
  }

  @PostMapping("/equipment/{equipmentId}/corrections")
  public FeedbackDto correction(
      @RequestHeader(value = "X-User-Id", required = false) String userId,
      @PathVariable String equipmentId,
      @Valid @RequestBody EquipmentCorrectionRequest request
  ) {
    return simService.createEquipmentCorrection(userContext.resolve(userId), equipmentId, request);
  }

  @GetMapping("/setup-templates")
  public List<ContentDto> setupTemplates(@RequestParam(required = false) String game) {
    return simService.setupTemplates(game);
  }

  @GetMapping("/setup-shares")
  public List<ContentDto> setupShares(@RequestParam(required = false) String game) {
    return simService.setupShares(game);
  }

  @GetMapping("/games/categories")
  public List<ContentDto> gameCategories() {
    return simService.gameCategories();
  }

  @GetMapping("/games")
  public List<ContentDto> games(@RequestParam(required = false) String category) {
    return simService.games(category);
  }

  @GetMapping("/games/{id}")
  public ContentDto gameDetail(@PathVariable String id) {
    return simService.detail(id);
  }

  @GetMapping("/tracks")
  public List<ContentDto> tracks(@RequestParam(required = false) String gameId) {
    return simService.tracks(gameId);
  }

  @GetMapping("/cars")
  public List<ContentDto> cars(@RequestParam(required = false) String gameId) {
    return simService.cars(gameId);
  }

  @GetMapping("/compatibility")
  public List<ContentDto> compatibility(
      @RequestParam(required = false) String equipmentId,
      @RequestParam(required = false) String gameId
  ) {
    return simService.compatibility(equipmentId, gameId);
  }

  @GetMapping("/rig-showcases")
  public List<ContentDto> rigShowcases() {
    return simService.rigShowcases();
  }

  @GetMapping("/activities")
  public List<ContentDto> activities(@RequestParam(required = false) String kind) {
    return simService.activities(kind);
  }

  @GetMapping("/buying-guides")
  public List<ContentDto> buyingGuides() {
    return simService.buyingGuides();
  }

  @GetMapping("/second-hand")
  public List<ContentDto> secondHand(@RequestParam(required = false) String status) {
    return simService.secondHand(status);
  }
}
