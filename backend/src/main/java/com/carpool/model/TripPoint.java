package com.carpool.model;

public record TripPoint(long id, long tripId, int seq, double lat, double lng, double cumDistM) {}
