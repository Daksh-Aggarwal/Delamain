package com.carpool.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.carpool.dao.*;
import com.carpool.exception.ConflictException;
import com.carpool.model.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import org.junit.jupiter.api.Test;

class BookingCapacityTest {
  @Test
  void acceptanceRechecksCapacityAfterLock() {
    BookingDao bookings = mock(BookingDao.class);
    TripDao trips = mock(TripDao.class);
    UserDao users = mock(UserDao.class);
    var service = new BookingService(bookings, trips, users, mock(MatchingService.class));
    var trip =
        new Trip(
            1,
            10,
            "Driver",
            true,
            "A",
            "B",
            LocalDateTime.now().plusDays(1),
            1,
            BigDecimal.TEN,
            100,
            TripStatus.OPEN);
    var pending = b(2, BookingStatus.PENDING);
    when(bookings.findById(2)).thenReturn(Optional.of(pending));
    when(trips.lock(1)).thenReturn(Optional.of(trip));
    when(bookings.findByTrip(1)).thenReturn(List.of(b(1, BookingStatus.ACCEPTED), pending));
    assertThrows(ConflictException.class, () -> service.transition(10, 2, BookingStatus.ACCEPTED));
    var order = inOrder(trips, bookings);
    order.verify(bookings).findById(2);
    order.verify(trips).lock(1);
    order.verify(bookings).findById(2);
    order.verify(bookings).findByTrip(1);
    verify(bookings, never()).status(anyLong(), any());
  }

  private Booking b(long id, BookingStatus status) {
    return new Booking(id, 1, id, "Rider", "A", 0, 0, "B", 0, 0, 0, 100, 1, BigDecimal.TEN, status);
  }
}
