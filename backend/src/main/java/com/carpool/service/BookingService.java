package com.carpool.service;

import com.carpool.dao.*;
import com.carpool.dto.Api.*;
import com.carpool.exception.*;
import com.carpool.model.*;
import com.carpool.util.GeoUtil;
import java.time.LocalDateTime;
import java.util.*;
import org.slf4j.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {
  private final BookingDao bookings;
  private final TripDao trips;
  private final UserDao users;
  private final MatchingService matching;
  private static final Logger log = LoggerFactory.getLogger(BookingService.class);

  public BookingService(BookingDao b, TripDao t, UserDao u, MatchingService m) {
    bookings = b;
    trips = t;
    users = u;
    matching = m;
  }

  private Booking get(long id) {
    return bookings.findById(id).orElseThrow(() -> new NotFoundException("Booking not found"));
  }

  private Trip lock(long id) {
    return trips.lock(id).orElseThrow(() -> new NotFoundException("Trip not found"));
  }

  public List<BookingView> mine(long user) {
    return bookings.mine(user).stream()
        .map(b -> new BookingView(b, trips.findById(b.tripId()).orElseThrow()))
        .toList();
  }

  public List<Booking> inbox(long user, long trip) {
    var t = trips.findById(trip).orElseThrow(() -> new NotFoundException("Trip not found"));
    if (t.driverId() != user) throw new ForbiddenException("Only the driver can view requests");
    return bookings.findByTrip(trip);
  }

  @Transactional(isolation = Isolation.READ_COMMITTED)
  public Booking create(long user, long id, RequestBooking r) {
    var t = lock(id);
    if (t.driverId() == user) throw new ForbiddenException("You cannot book your own trip");
    if (t.status() != TripStatus.OPEN)
      throw new ConflictException("This trip is no longer open for new bookings");

    if (t.womenOnly()) {
      var rider =
          users.findById(user).orElseThrow(() -> new NotFoundException("Rider account not found"));
      if (rider.gender() == Gender.MALE) {
        throw new ForbiddenException("This is a women-only ride");
      }
    }

    if (bookings.findByTrip(id).stream()
        .anyMatch(
            b ->
                b.riderId() == user
                    && (b.status() == BookingStatus.PENDING
                        || b.status() == BookingStatus.ACCEPTED)))
      throw new ConflictException("You already have a request for this trip");
    var m = matching.require(t, r.pickup(), r.dropoff(), r.seats());
    long booking =
        bookings.create(id, user, r, m.pickupProgressM(), m.dropoffProgressM(), m.fare());
    log.info("Booking requested id={} trip={}", booking, id);
    return get(booking);
  }

  @Transactional(isolation = Isolation.READ_COMMITTED)
  public Booking transition(long user, long id, BookingStatus next) {
    var initial = get(id);
    var t = lock(initial.tripId());
    var b = get(id);
    if (next == BookingStatus.CANCELLED) {
      if (b.riderId() != user)
        throw new ForbiddenException("Only the rider can cancel this booking");
      if (b.status() != BookingStatus.PENDING && b.status() != BookingStatus.ACCEPTED)
        throw new ConflictException("This booking cannot be cancelled");
    } else {
      if (t.driverId() != user)
        throw new ForbiddenException("Only the driver can respond to requests");
      if (b.status() != BookingStatus.PENDING)
        throw new ConflictException("This request has already been handled");
      if (t.status() != TripStatus.OPEN || !t.departureTime().isAfter(LocalDateTime.now()))
        throw new ConflictException("This trip is no longer available");
      if (next == BookingStatus.ACCEPTED
          && GeoUtil.seatsLeft(
                  t.seatsTotal(),
                  bookings.findByTrip(t.id()),
                  b.pickupProgressM(),
                  b.dropoffProgressM())
              < b.seats()) {
        log.warn("Seat capacity conflict booking={}", id);
        throw new ConflictException("Not enough seats on this segment");
      }
    }
    bookings.status(id, next);
    log.info("Booking state id={} status={}", id, next);
    return get(id);
  }
}
