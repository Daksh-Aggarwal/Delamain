package com.carpool.controller;

import com.carpool.dto.Api.*;
import com.carpool.model.Review;
import com.carpool.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ReviewController {
  private final ReviewService reviews;

  public ReviewController(ReviewService r) {
    reviews = r;
  }

  @PostMapping("/reviews")
  @ResponseStatus(HttpStatus.CREATED)
  public Review create(@AuthenticationPrincipal Long user, @Valid @RequestBody CreateReview req) {
    return reviews.create(user, req);
  }

  @GetMapping("/reviews/user/{id}")
  public ReviewSummaryView forUser(@PathVariable long id) {
    return reviews.getReviewsForUser(id);
  }
}
