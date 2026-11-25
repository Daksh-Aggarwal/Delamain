package com.carpool.controller;

import com.carpool.dto.Api.*;
import com.carpool.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AuthController {
  private final AuthService auth;

  public AuthController(AuthService a) {
    auth = a;
  }

  @PostMapping("/auth/register")
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  public Auth register(@Valid @RequestBody Register r) {
    return auth.register(r);
  }

  @PostMapping("/auth/login")
  public Auth login(@Valid @RequestBody Login r) {
    return auth.login(r);
  }

  @GetMapping("/me")
  public UserView me(@AuthenticationPrincipal Long user) {
    return auth.me(user);
  }

  @PutMapping("/me/gender")
  public UserView updateGender(
      @AuthenticationPrincipal Long user, @Valid @RequestBody UpdateGender r) {
    return auth.updateGender(user, r.gender());
  }
}
