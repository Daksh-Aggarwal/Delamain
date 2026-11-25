package com.carpool.controller;

import com.carpool.dto.Api.*;
import com.carpool.service.DriverVerificationService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/driver-verification")
public class DriverVerificationController {
  private final DriverVerificationService verification;

  public DriverVerificationController(DriverVerificationService verification) {
    this.verification = verification;
  }

  @GetMapping
  public DriverVerificationView status(@AuthenticationPrincipal Long user) {
    return verification.status(user);
  }

  @PostMapping
  public DriverVerificationView verify(
      @AuthenticationPrincipal Long user, @Valid @RequestBody VerifyDriverId req) {
    return verification.verify(user, req);
  }
}
