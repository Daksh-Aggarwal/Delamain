package com.carpool.service;

import com.carpool.dao.*;
import com.carpool.dto.Api.*;
import com.carpool.exception.ConflictException;
import com.carpool.model.*;
import com.carpool.util.GeoUtil;
import java.math.*;
import java.time.LocalDateTime;
import java.util.*;
import org.slf4j.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class MatchingService {
  private final TripDao trips;
  private final TripPointDao points;
  private final BookingDao bookings;
  private final UserDao users;
  private final ReviewDao reviews;
  private final double tolerance, minSegment;
  private static final Logger log = LoggerFactory.getLogger(MatchingService.class);

  public MatchingService(
      TripDao t,
      TripPointDao p,
      BookingDao b,
      UserDao u,
      ReviewDao r,
      @Value("${match.tolerance-meters}") double tolerance,
      @Value("${match.min-segment-meters}") double min) {
    trips = t;
    points = p;
    bookings = b;
    users = u;
    reviews = r;
    this.tolerance = tolerance;
    minSegment = min;
  }

  public Optional<TripMatch> match(Trip t, Point pickup, Point dropoff, int seats) {
    if (t.status() != TripStatus.OPEN || !t.departureTime().isAfter(LocalDateTime.now()))
      return Optional.empty();
    var ps = points.findByTrip(t.id());
    var p = GeoUtil.project(pickup.lat(), pickup.lng(), ps);
    var d = GeoUtil.project(dropoff.lat(), dropoff.lng(), ps);
    if (!GeoUtil.matches(p, d, tolerance, minSegment)) return Optional.empty();
    int left =
        GeoUtil.seatsLeft(t.seatsTotal(), bookings.findByTrip(t.id()), p.progress(), d.progress());
    if (left < seats) return Optional.empty();
    BigDecimal fare =
        t.totalPrice()
            .multiply(BigDecimal.valueOf((d.progress() - p.progress()) / t.routeLengthM()))
            .setScale(2, RoundingMode.HALF_UP);
    double driverRating = reviews.getAverageRating(t.driverId());
    int driverReviewCount = reviews.countReviews(t.driverId());
    double co2 =
        Math.round(((d.progress() - p.progress()) / 1000.0) * seats * 0.12 * 100.0) / 100.0;
    return Optional.of(
        new TripMatch(
            t,
            t.driverName(),
            p.progress(),
            d.progress(),
            p.offset(),
            d.offset(),
            fare,
            left,
            driverRating,
            driverReviewCount,
            co2));
  }

  public TripMatch require(Trip t, Point p, Point d, int seats) {
    return match(t, p, d, seats)
        .orElseThrow(
            () -> {
              log.warn("Match unavailable trip={}", t.id());
              return new ConflictException(
                  "The route does not match or there are not enough seats");
            });
  }

  public List<TripMatch> search(long user, Search r) {
    var searcher = users.findById(user).orElse(null);
    boolean isMale = searcher != null && searcher.gender() == Gender.MALE;

    return trips.search(r.date(), user).stream()
        .filter(t -> !t.womenOnly() || !isMale)
        .map(t -> match(t, r.pickup(), r.dropoff(), r.seats()))
        .flatMap(Optional::stream)
        .sorted(
            Comparator.comparingDouble((TripMatch m) -> m.pickupOffsetM() + m.dropoffOffsetM())
                .thenComparing(m -> m.trip().departureTime()))
        .toList();
  }
}
