package com.carpool.controller;

import com.carpool.dto.Api.*;
import com.carpool.model.EmergencyContact;
import com.carpool.model.SosAlert;
import com.carpool.service.SafetyService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class SafetyController {
  private final SafetyService safety;

  public SafetyController(SafetyService safety) {
    this.safety = safety;
  }

  @GetMapping("/emergency-contacts")
  public List<EmergencyContact> listContacts(@AuthenticationPrincipal Long user) {
    return safety.listContacts(user);
  }

  @PostMapping("/emergency-contacts")
  @ResponseStatus(HttpStatus.CREATED)
  public EmergencyContact addContact(
      @AuthenticationPrincipal Long user, @Valid @RequestBody CreateEmergencyContact req) {
    return safety.addContact(user, req);
  }

  @DeleteMapping("/emergency-contacts/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteContact(@AuthenticationPrincipal Long user, @PathVariable long id) {
    safety.deleteContact(user, id);
  }

  @GetMapping("/sos")
  public List<SosAlert> listAlerts(@AuthenticationPrincipal Long user) {
    return safety.listAlerts(user);
  }

  @PostMapping("/sos")
  @ResponseStatus(HttpStatus.CREATED)
  public SosDispatchView triggerSos(
      @AuthenticationPrincipal Long user, @Valid @RequestBody TriggerSos req) {
    return safety.triggerSos(user, req);
  }

  @PostMapping("/sos/{id}/resolve")
  public SosAlert resolveSos(@AuthenticationPrincipal Long user, @PathVariable long id) {
    return safety.resolveSos(user, id);
  }
}
