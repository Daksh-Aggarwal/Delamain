package com.carpool.model;

import java.time.LocalDateTime;

public record SosAlert(
    long id,
    long userId,
    Long tripId,
    Long bookingId,
    Double lat,
    Double lng,
    String note,
    SosStatus status,
    LocalDateTime createdAt,
    LocalDateTime resolvedAt) {}
