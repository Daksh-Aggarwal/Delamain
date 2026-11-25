package com.carpool.controller;

import com.carpool.dto.Api.*;
import com.carpool.service.*;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/trips")
public class TripController {
  private final TripService trips;
  private final MatchingService matching;

  public TripController(TripService t, MatchingService m) {
    trips = t;
    matching = m;
  }

  @PostMapping
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  public TripDetail create(@AuthenticationPrincipal Long u, @Valid @RequestBody CreateTrip r) {
    return trips.create(u, r);
  }

  @GetMapping("/mine")
  public List<TripDetail> mine(@AuthenticationPrincipal Long u) {
    return trips.mine(u);
  }

  @GetMapping("/{id}")
  public TripDetail detail(@PathVariable long id) {
    return trips.detail(id);
  }

  @PostMapping("/{id}/cancel")
  public TripDetail cancel(@AuthenticationPrincipal Long u, @PathVariable long id) {
    return trips.cancel(u, id);
  }

  @PostMapping("/{id}/start")
  public TripDetail startTrip(@AuthenticationPrincipal Long u, @PathVariable long id) {
    return trips.startTrip(u, id);
  }

  @PostMapping("/{id}/complete")
  public TripDetail completeTrip(@AuthenticationPrincipal Long u, @PathVariable long id) {
    return trips.completeTrip(u, id);
  }

  @GetMapping("/{id}/share")
  public ShareTripView shareTrip(@PathVariable long id) {
    return trips.share(id);
  }

  @PostMapping("/search")
  public List<TripMatch> search(@AuthenticationPrincipal Long u, @Valid @RequestBody Search r) {
    return matching.search(u, r);
  }
}
