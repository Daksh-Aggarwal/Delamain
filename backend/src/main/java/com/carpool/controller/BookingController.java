package com.carpool.controller;

import com.carpool.dto.Api.*;
import com.carpool.model.*;
import com.carpool.service.BookingService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class BookingController {
  private final BookingService bookings;

  public BookingController(BookingService b) {
    bookings = b;
  }

  @PostMapping("/trips/{id}/bookings")
  @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
  public Booking create(
      @AuthenticationPrincipal Long u,
      @PathVariable long id,
      @Valid @RequestBody RequestBooking r) {
    return bookings.create(u, id, r);
  }

  @GetMapping("/bookings/mine")
  public List<BookingView> mine(@AuthenticationPrincipal Long u) {
    return bookings.mine(u);
  }

  @GetMapping("/trips/{id}/bookings")
  public List<Booking> inbox(@AuthenticationPrincipal Long u, @PathVariable long id) {
    return bookings.inbox(u, id);
  }

  @PostMapping("/bookings/{id}/accept")
  public Booking accept(@AuthenticationPrincipal Long u, @PathVariable long id) {
    return bookings.transition(u, id, BookingStatus.ACCEPTED);
  }

  @PostMapping("/bookings/{id}/reject")
  public Booking reject(@AuthenticationPrincipal Long u, @PathVariable long id) {
    return bookings.transition(u, id, BookingStatus.REJECTED);
  }

  @PostMapping("/bookings/{id}/cancel")
  public Booking cancel(@AuthenticationPrincipal Long u, @PathVariable long id) {
    return bookings.transition(u, id, BookingStatus.CANCELLED);
  }
}
