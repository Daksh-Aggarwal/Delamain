package com.carpool.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.carpool.dao.*;
import com.carpool.dto.Api.CreateTrip;
import com.carpool.dto.Api.Point;
import com.carpool.exception.*;
import com.carpool.model.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class TripLifecycleAndSafetyTest {
  private TripDao trips;
  private TripPointDao points;
  private BookingDao bookings;
  private UserDao users;
  private ReviewDao reviews;
  private TripService tripService;
  private BookingService bookingService;
  private MatchingService matchingService;

  @BeforeEach
  void setup() {
    trips = mock(TripDao.class);
    points = mock(TripPointDao.class);
    bookings = mock(BookingDao.class);
    users = mock(UserDao.class);
    reviews = mock(ReviewDao.class);
    matchingService = mock(MatchingService.class);
    tripService = new TripService(trips, points, bookings, users, reviews);
    bookingService = new BookingService(bookings, trips, users, matchingService);
  }

  @Test
  void driverCanStartAndCompleteTrip() {
    long tripId = 20L;
    long driverId = 1L;
    var openTrip =
        new Trip(
            tripId,
            driverId,
            "Arjun",
            true,
            "Patiala",
            "Delhi",
            LocalDateTime.now().plusHours(1),
            3,
            BigDecimal.valueOf(780),
            250000,
            TripStatus.OPEN);

    when(trips.lock(tripId)).thenReturn(Optional.of(openTrip));
    when(trips.findById(tripId)).thenReturn(Optional.of(openTrip));
    when(bookings.findByTrip(tripId)).thenReturn(List.of());
    when(points.findByTrip(tripId)).thenReturn(List.of());

    // Start trip
    tripService.startTrip(driverId, tripId);
    verify(trips).updateStatus(tripId, TripStatus.EN_ROUTE);

    // Complete trip
    tripService.completeTrip(driverId, tripId);
    verify(trips).updateStatus(tripId, TripStatus.COMPLETED);
    verify(bookings).completeAcceptedForTrip(tripId);
  }

  @Test
  void nonDriverCannotStartTrip() {
    long tripId = 20L;
    var openTrip =
        new Trip(
            tripId,
            1L,
            "Arjun",
            true,
            "Patiala",
            "Delhi",
            LocalDateTime.now().plusHours(1),
            3,
            BigDecimal.valueOf(780),
            250000,
            TripStatus.OPEN);

    when(trips.lock(tripId)).thenReturn(Optional.of(openTrip));
    assertThrows(ForbiddenException.class, () -> tripService.startTrip(99L, tripId));
  }

  @Test
  void maleDriverCannotCreateWomenOnlyRide() {
    long maleDriverId = 1L;
    var maleUser =
        new User(
            maleDriverId,
            "Arjun",
            "arjun@test.com",
            "9876543210",
            "hash",
            Gender.MALE,
            true,
            null,
            null,
            null,
            null);
    when(users.findById(maleDriverId)).thenReturn(Optional.of(maleUser));

    var req =
        new CreateTrip(
            "Patiala",
            "Delhi",
            LocalDateTime.now().plusDays(1),
            3,
            BigDecimal.valueOf(780),
            List.of(new Point(30.33, 76.38, "A"), new Point(28.61, 77.20, "B")),
            true, // womenOnly
            "Honda City",
            "PB11",
            LuggageCapacity.SMALL,
            true,
            true,
            true,
            false);

    assertThrows(BadRequestException.class, () -> tripService.create(maleDriverId, req));
  }

  @Test
  void maleRiderCannotBookWomenOnlyRide() {
    long tripId = 50L;
    long maleRiderId = 5L;
    var womenOnlyTrip =
        new Trip(
            tripId,
            2L,
            "Meera",
            true,
            "Patiala",
            "Delhi",
            LocalDateTime.now().plusDays(1),
            3,
            BigDecimal.valueOf(780),
            250000,
            TripStatus.OPEN,
            true, // womenOnly
            "i20",
            "PB11",
            LuggageCapacity.SMALL,
            true,
            true,
            true,
            false);

    var maleRider =
        new User(
            maleRiderId,
            "Kabir",
            "kabir@test.com",
            "9876543211",
            "hash",
            Gender.MALE,
            true,
            null,
            null,
            null,
            null);

    when(trips.lock(tripId)).thenReturn(Optional.of(womenOnlyTrip));
    when(users.findById(maleRiderId)).thenReturn(Optional.of(maleRider));

    var req =
        new com.carpool.dto.Api.RequestBooking(
            new Point(30.33, 76.38, "A"), new Point(28.61, 77.20, "B"), 1);

    assertThrows(
        ForbiddenException.class, () -> bookingService.create(maleRiderId, tripId, req));
  }
}
