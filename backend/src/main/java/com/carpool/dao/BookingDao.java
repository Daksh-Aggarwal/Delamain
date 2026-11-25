package com.carpool.dao;

import com.carpool.dto.Api.RequestBooking;
import com.carpool.model.*;
import java.math.BigDecimal;
import java.util.*;

public interface BookingDao {
  Optional<Booking> findById(long id);

  List<Booking> findByTrip(long trip);

  List<Booking> mine(long rider);

  long create(
      long trip, long rider, RequestBooking req, double pickup, double dropoff, BigDecimal fare);

  void status(long id, BookingStatus status);

  void cancelTrip(long trip);

  void completeAcceptedForTrip(long trip);

  double calculateEcoSavingsKg(long userId);

  int countCompletedRides(long userId);
}
