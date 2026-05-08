package com.intakeracing.api.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.intakeracing.api.service.ExternalF1Service;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/external/f1")
public class ExternalF1Controller {
  private final ExternalF1Service service;

  public ExternalF1Controller(ExternalF1Service service) {
    this.service = service;
  }

  @GetMapping("/providers")
  public Map<String, Object> providers() {
    return service.providers();
  }

  @GetMapping("/jolpica/{season}/races")
  public JsonNode races(@PathVariable String season) {
    return service.jolpicaRaces(season);
  }

  @GetMapping("/jolpica/{season}/drivers")
  public JsonNode drivers(@PathVariable String season) {
    return service.jolpicaDrivers(season);
  }

  @GetMapping("/jolpica/{season}/constructors")
  public JsonNode constructors(@PathVariable String season) {
    return service.jolpicaConstructors(season);
  }

  @GetMapping("/jolpica/{season}/circuits")
  public JsonNode circuits(@PathVariable String season) {
    return service.jolpicaCircuits(season);
  }

  @GetMapping("/jolpica/{season}/driver-standings")
  public JsonNode driverStandings(@PathVariable String season) {
    return service.jolpicaDriverStandings(season);
  }

  @GetMapping("/jolpica/{season}/constructor-standings")
  public JsonNode constructorStandings(@PathVariable String season) {
    return service.jolpicaConstructorStandings(season);
  }

  @GetMapping("/jolpica/{season}/{round}/results")
  public JsonNode raceResults(@PathVariable String season, @PathVariable String round) {
    return service.jolpicaRaceResults(season, round);
  }

  @GetMapping("/jolpica/{season}/{round}/qualifying")
  public JsonNode qualifying(@PathVariable String season, @PathVariable String round) {
    return service.jolpicaQualifying(season, round);
  }

  @GetMapping("/jolpica/{season}/{round}/laps")
  public JsonNode laps(@PathVariable String season, @PathVariable String round) {
    return service.jolpicaLaps(season, round);
  }

  @GetMapping("/jolpica/{season}/{round}/pitstops")
  public JsonNode pitStops(@PathVariable String season, @PathVariable String round) {
    return service.jolpicaPitStops(season, round);
  }

  @GetMapping("/openf1/{endpoint}")
  public JsonNode openF1(@PathVariable String endpoint, @RequestParam Map<String, String> params) {
    return service.openF1(endpoint, params);
  }
}
