package com.carpool.service;

import com.carpool.dao.*;
import com.carpool.dto.Api.*;
import com.carpool.exception.*;
import com.carpool.model.*;
import java.util.List;
import org.slf4j.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReviewService {
  private final ReviewDao reviews;
  private final TripDao trips;
  private final BookingDao bookings;
  private final UserDao users;
  private static final Logger log = LoggerFactory.getLogger(ReviewService.class);

  public ReviewService(ReviewDao r, TripDao t, BookingDao b, UserDao u) {
    reviews = r;
    trips = t;
    bookings = b;
    users = u;
  }

  @Transactional
  public Review create(long reviewerId, CreateReview r) {
    if (reviewerId == r.revieweeId()) {
      throw new BadRequestException("You cannot review yourself");
    }
    var trip =
        trips.findById(r.tripId()).orElseThrow(() -> new NotFoundException("Trip not found"));
    if (trip.status() != TripStatus.COMPLETED) {
      throw new ConflictException("You can only review participants after the trip is completed");
    }
    var tripBookings = bookings.findByTrip(r.tripId());

    boolean validRelationship = false;
    if (trip.driverId() == reviewerId) {
      validRelationship =
          tripBookings.stream()
              .anyMatch(
                  b ->
                      b.riderId() == r.revieweeId()
                          && (b.status() == BookingStatus.ACCEPTED
                              || b.status() == BookingStatus.COMPLETED));
    } else if (trip.driverId() == r.revieweeId()) {
      validRelationship =
          tripBookings.stream()
              .anyMatch(
                  b ->
                      b.riderId() == reviewerId
                          && (b.status() == BookingStatus.ACCEPTED
                              || b.status() == BookingStatus.COMPLETED));
    }

    if (!validRelationship) {
      throw new ForbiddenException("You can only review confirmed ride participants");
    }

    if (reviews.hasReviewed(r.tripId(), reviewerId, r.revieweeId())) {
      throw new ConflictException("You have already reviewed this person for this trip");
    }

    long reviewId =
        reviews.create(r.tripId(), reviewerId, r.revieweeId(), r.rating(), r.comment());
    log.info(
        "Review created id={} trip={} reviewer={} reviewee={} rating={}",
        reviewId,
        r.tripId(),
        reviewerId,
        r.revieweeId(),
        r.rating());
    return reviews.findById(reviewId).orElseThrow();
  }

  public ReviewSummaryView getReviewsForUser(long userId) {
    users.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
    var list = reviews.findByReviewee(userId);
    double avg = reviews.getAverageRating(userId);
    int count = reviews.countReviews(userId);
    return new ReviewSummaryView(avg, count, list);
  }
}
