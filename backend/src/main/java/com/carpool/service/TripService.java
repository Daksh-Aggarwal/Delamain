package com.carpool.service;

import com.carpool.dao.*;
import com.carpool.dto.Api.*;
import com.carpool.exception.*;
import com.carpool.model.*;
import com.carpool.util.GeoUtil;
import java.util.*;
import org.slf4j.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TripService {
  private final TripDao trips;
  private final TripPointDao points;
  private final BookingDao bookings;
  private final UserDao users;
  private final ReviewDao reviews;
  private final RoutingService routing;
  private static final Logger log = LoggerFactory.getLogger(TripService.class);

  public TripService(
      TripDao t, TripPointDao p, BookingDao b, UserDao u, ReviewDao r) {
    this(t, p, b, u, r, null);
  }

  @Autowired
  public TripService(
      TripDao t, TripPointDao p, BookingDao b, UserDao u, ReviewDao r, RoutingService routing) {
    trips = t;
    points = p;
    bookings = b;
    users = u;
    reviews = r;
    this.routing = routing;
  }

  public Trip get(long id) {
    return trips.findById(id).orElseThrow(() -> new NotFoundException("Trip " + id + " not found"));
  }

  public TripDetail detail(long id) {
    var t = get(id);
    var bs = bookings.findByTrip(id);
    double rating = reviews.getAverageRating(t.driverId());
    int reviewCount = reviews.countReviews(t.driverId());
    int confirmedSeats = bs.stream()
        .filter(
            b -> b.status() == BookingStatus.ACCEPTED
                || b.status() == BookingStatus.COMPLETED)
        .mapToInt(Booking::seats)
        .sum();
    double co2 = Math.round(
        (t.routeLengthM() / 1000.0) * Math.max(1, confirmedSeats) * 0.12 * 100.0)
        / 100.0;
    return new TripDetail(
        t,
        points.findByTrip(id),
        GeoUtil.seatsLeft(t.seatsTotal(), bs, 0, t.routeLengthM()),
        bs.stream().filter(b -> b.status() == BookingStatus.PENDING).count(),
        rating,
        reviewCount,
        co2);
  }

  public List<TripDetail> mine(long user) {
    return trips.mine(user).stream().map(t -> detail(t.id())).toList();
  }

  @Transactional
  public TripDetail create(long user, CreateTrip r) {
    if (Boolean.TRUE.equals(r.womenOnly())) {
      var driver = users.findById(user).orElseThrow(() -> new NotFoundException("Driver account not found"));
      if (driver.gender() == Gender.MALE) {
        throw new BadRequestException("Only women drivers can create women-only rides");
      }
    }
    List<Point> routePoints = routing != null ? routing.route(r.points()) : r.points();
    double length = 0;
    List<Double> distances = new ArrayList<>();
    distances.add(0.0);
    for (int i = 1; i < routePoints.size(); i++) {
      var a = routePoints.get(i - 1);
      var b = routePoints.get(i);
      length += GeoUtil.haversine(a.lat(), a.lng(), b.lat(), b.lng());
      distances.add(length);
    }
    if (length < 500)
      throw new BadRequestException("Choose a route at least 500 metres long");
    long id = trips.create(user, r, length);
    for (int i = 0; i < routePoints.size(); i++) {
      var p = routePoints.get(i);
      points.create(id, i, p.lat(), p.lng(), distances.get(i));
    }
    log.info("Trip created id={} driver={} womenOnly={}", id, user, r.womenOnly());
    return detail(id);
  }

  @Transactional
  public TripDetail cancel(long user, long id) {
    var t = trips.lock(id).orElseThrow(() -> new NotFoundException("Trip not found"));
    if (t.driverId() != user)
      throw new ForbiddenException("Only the driver can cancel this trip");
    if (t.status() != TripStatus.OPEN)
      throw new ConflictException("This trip is no longer open");
    trips.cancel(id);
    bookings.cancelTrip(id);
    log.info("Trip cancelled id={}", id);
    return detail(id);
  }

  @Transactional
  public TripDetail startTrip(long user, long id) {
    var t = trips.lock(id).orElseThrow(() -> new NotFoundException("Trip not found"));
    if (t.driverId() != user)
      throw new ForbiddenException("Only the driver can start this trip");
    if (t.status() != TripStatus.OPEN)
      throw new ConflictException("Only open trips can be marked en route");
    trips.updateStatus(id, TripStatus.EN_ROUTE);
    log.info("Trip started (EN_ROUTE) id={}", id);
    return detail(id);
  }

  @Transactional
  public TripDetail completeTrip(long user, long id) {
    var t = trips.lock(id).orElseThrow(() -> new NotFoundException("Trip not found"));
    if (t.driverId() != user)
      throw new ForbiddenException("Only the driver can complete this trip");
    if (t.status() != TripStatus.OPEN && t.status() != TripStatus.EN_ROUTE)
      throw new ConflictException("Trip cannot be completed from current state: " + t.status());
    trips.updateStatus(id, TripStatus.COMPLETED);
    bookings.completeAcceptedForTrip(id);
    log.info("Trip completed id={}", id);
    return detail(id);
  }

  public ShareTripView share(long id) {
    var d = detail(id);
    var t = d.trip();
    String car = t.vehicleModel() != null && !t.vehicleModel().isBlank()
        ? t.vehicleModel()
            + (t.vehicleNumber() != null && !t.vehicleNumber().isBlank()
                ? " (" + t.vehicleNumber() + ")"
                : "")
        : "Private Car";
    String shareText = String.format(
        "🚗 Delamain Carpool with %s\n📍 %s → %s\n🕒 %s\n🚘 Vehicle: %s\n🌿 Eco Impact: ~%.1f kg CO₂ saved\nStatus: %s",
        t.driverName(),
        t.originLabel(),
        t.destLabel(),
        t.departureTime().toString().replace('T', ' '),
        car,
        d.co2SavingsEstimatedKg(),
        t.status());
    return new ShareTripView(
        id,
        shareText,
        t.driverName(),
        t.originLabel(),
        t.destLabel(),
        t.departureTime(),
        car,
        t.status(),
        d.co2SavingsEstimatedKg());
  }
}
