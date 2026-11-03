package com.carpool.model;

public record Booking(
    long id,
    long tripId,
    long riderId,
    String riderName,
    String pickupLabel,
    double pickupLat,
    double pickupLng,
    String dropoffLabel,
    double dropoffLat,
    double dropoffLng,
    double pickupProgressM,
    double dropoffProgressM,
    int seats,
    java.math.BigDecimal fare,
    BookingStatus status) {}
