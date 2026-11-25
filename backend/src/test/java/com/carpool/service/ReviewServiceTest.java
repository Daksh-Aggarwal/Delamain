package com.carpool.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.carpool.dao.*;
import com.carpool.dto.Api.CreateReview;
import com.carpool.exception.*;
import com.carpool.model.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ReviewServiceTest {
  private ReviewDao reviews;
  private TripDao trips;
  private BookingDao bookings;
  private UserDao users;
  private ReviewService service;

  @BeforeEach
  void setup() {
    reviews = mock(ReviewDao.class);
    trips = mock(TripDao.class);
    bookings = mock(BookingDao.class);
    users = mock(UserDao.class);
    service = new ReviewService(reviews, trips, bookings, users);
  }

  @Test
  void createsReviewForCompletedRidePassengerToDriver() {
    long tripId = 10L;
    long riderId = 2L;
    long driverId = 1L;

    var trip =
        new Trip(
            tripId,
            driverId,
            "Arjun",
            true,
            "Patiala",
            "Delhi",
            LocalDateTime.now().minusHours(5),
            3,
            BigDecimal.valueOf(780),
            250000,
            TripStatus.COMPLETED);
    var booking =
        new Booking(
            5L,
            tripId,
            riderId,
            "Meera",
            "Patiala",
            30.3,
            76.4,
            "Delhi",
            28.6,
            77.2,
            0,
            250000,
            1,
            BigDecimal.valueOf(780),
            BookingStatus.COMPLETED);

    when(trips.findById(tripId)).thenReturn(Optional.of(trip));
    when(bookings.findByTrip(tripId)).thenReturn(List.of(booking));
    when(reviews.hasReviewed(tripId, riderId, driverId)).thenReturn(false);
    when(reviews.create(tripId, riderId, driverId, 5, "Great driving! Highly recommended!"))
        .thenReturn(101L);
    when(reviews.findById(101L))
        .thenReturn(
            Optional.of(
                new Review(
                    101L,
                    tripId,
                    riderId,
                    "Meera",
                    driverId,
                    "Arjun",
                    5,
                    "Great driving! Highly recommended!",
                    LocalDateTime.now())));

    var res =
        service.create(
            riderId, new CreateReview(tripId, driverId, 5, "Great driving! Highly recommended!"));
    assertNotNull(res);
    assertEquals(5, res.rating());
    assertEquals("Arjun", res.revieweeName());
    verify(reviews).create(tripId, riderId, driverId, 5, "Great driving! Highly recommended!");
  }

  @Test
  void rejectsSelfReview() {
    assertThrows(
        BadRequestException.class,
        () -> service.create(1L, new CreateReview(10L, 1L, 5, "I am great!")));
  }

  @Test
  void rejectsReviewIfTripIsNotCompleted() {
    var trip =
        new Trip(
            10L,
            1L,
            "Arjun",
            true,
            "Patiala",
            "Delhi",
            LocalDateTime.now().plusDays(1),
            3,
            BigDecimal.valueOf(780),
            250000,
            TripStatus.OPEN);
    when(trips.findById(10L)).thenReturn(Optional.of(trip));

    assertThrows(
        ConflictException.class,
        () -> service.create(2L, new CreateReview(10L, 1L, 5, "Trip has not happened yet")));
  }

  @Test
  void rejectsReviewIfParticipantNotConfirmedOnTrip() {
    var trip =
        new Trip(
            10L,
            1L,
            "Arjun",
            true,
            "Patiala",
            "Delhi",
            LocalDateTime.now().minusHours(2),
            3,
            BigDecimal.valueOf(780),
            250000,
            TripStatus.COMPLETED);
    when(trips.findById(10L)).thenReturn(Optional.of(trip));
    when(bookings.findByTrip(10L)).thenReturn(List.of()); // no bookings for user 99

    assertThrows(
        ForbiddenException.class,
        () -> service.create(99L, new CreateReview(10L, 1L, 4, "I wasn't on this ride")));
  }
}
