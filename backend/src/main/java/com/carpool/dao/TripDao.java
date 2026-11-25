package com.carpool.dao;

import com.carpool.dto.Api.CreateTrip;
import com.carpool.model.*;
import java.time.LocalDate;
import java.util.*;

public interface TripDao {
  Optional<Trip> findById(long id);

  Optional<Trip> lock(long id);

  List<Trip> mine(long driver);

  List<Trip> search(LocalDate date, long excludedDriver);

  long create(long driver, CreateTrip request, double length);

  void cancel(long id);

  void updateStatus(long id, TripStatus status);
}
