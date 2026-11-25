package com.carpool.model;

import java.time.LocalDateTime;

public record Review(
    long id,
    long tripId,
    long reviewerId,
    String reviewerName,
    long revieweeId,
    String revieweeName,
    int rating,
    String comment,
    LocalDateTime createdAt) {}
