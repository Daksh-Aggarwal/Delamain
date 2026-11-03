package com.carpool.model;

public record Trip(
    long id,
    long driverId,
    String driverName,
    String originLabel,
    String destLabel,
    java.time.LocalDateTime departureTime,
    int seatsTotal,
    java.math.BigDecimal totalPrice,
    double routeLengthM,
    TripStatus status) {}
