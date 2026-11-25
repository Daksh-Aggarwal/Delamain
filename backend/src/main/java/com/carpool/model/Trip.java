package com.carpool.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record Trip(
    long id,
    long driverId,
    String driverName,
    boolean driverVerified,
    String originLabel,
    String destLabel,
    LocalDateTime departureTime,
    int seatsTotal,
    BigDecimal totalPrice,
    double routeLengthM,
    TripStatus status,
    boolean womenOnly,
    String vehicleModel,
    String vehicleNumber,
    LuggageCapacity luggageCapacity,
    boolean musicAllowed,
    boolean acAvailable,
    boolean noSmoking,
    boolean petsAllowed) {

  // Backward compatible 11-param constructor for existing tests
  public Trip(
      long id,
      long driverId,
      String driverName,
      boolean driverVerified,
      String originLabel,
      String destLabel,
      LocalDateTime departureTime,
      int seatsTotal,
      BigDecimal totalPrice,
      double routeLengthM,
      TripStatus status) {
    this(
        id,
        driverId,
        driverName,
        driverVerified,
        originLabel,
        destLabel,
        departureTime,
        seatsTotal,
        totalPrice,
        routeLengthM,
        status,
        false,
        null,
        null,
        LuggageCapacity.SMALL,
        true,
        true,
        true,
        false);
  }
}
