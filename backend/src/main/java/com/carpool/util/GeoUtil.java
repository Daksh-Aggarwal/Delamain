package com.carpool.util;

import com.carpool.model.*;
import java.util.*;

public final class GeoUtil {
  private GeoUtil() {}

  private static final double R = 6371000;

  public record Projection(double offset, double progress) {}

  public static double haversine(double a, double b, double c, double d) {
    double x = Math.sin(Math.toRadians(c - a) / 2), y = Math.sin(Math.toRadians(d - b) / 2);
    double h = x * x + Math.cos(Math.toRadians(a)) * Math.cos(Math.toRadians(c)) * y * y;
    return 2 * R * Math.asin(Math.sqrt(Math.min(1, h)));
  }

  public static Projection project(double lat, double lng, List<TripPoint> points) {
    if (points.size() < 2) throw new IllegalArgumentException("A route needs two points");
    Projection best = null;
    double cos = Math.cos(Math.toRadians(lat));
    double px = R * Math.toRadians(lng) * cos, py = R * Math.toRadians(lat);
    for (int i = 0; i < points.size() - 1; i++) {
      var a = points.get(i);
      var b = points.get(i + 1);
      double ax = R * Math.toRadians(a.lng()) * cos, ay = R * Math.toRadians(a.lat());
      double dx = R * Math.toRadians(b.lng() - a.lng()) * cos,
          dy = R * Math.toRadians(b.lat() - a.lat());
      double len = dx * dx + dy * dy;
      double t = len == 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
      double offset = Math.hypot(px - ax - t * dx, py - ay - t * dy);
      var p = new Projection(offset, a.cumDistM() + t * (b.cumDistM() - a.cumDistM()));
      if (best == null || p.offset() < best.offset()) best = p;
    }
    return best;
  }

  public static boolean matches(Projection p, Projection d, double tolerance, double minSegment) {
    return p.offset() <= tolerance
        && d.offset() <= tolerance
        && d.progress() - p.progress() >= minSegment;
  }

  public static int seatsLeft(int total, List<Booking> bookings, double p, double d) {
    List<Double> checkpoints = new ArrayList<>();
    checkpoints.add(p);
    bookings.stream()
        .filter(
            b ->
                b.status() == BookingStatus.ACCEPTED
                    && b.pickupProgressM() > p
                    && b.pickupProgressM() < d)
        .forEach(b -> checkpoints.add(b.pickupProgressM()));
    int peak = 0;
    for (double x : checkpoints) {
      int occupied =
          bookings.stream()
              .filter(
                  b ->
                      b.status() == BookingStatus.ACCEPTED
                          && b.pickupProgressM() <= x
                          && x < b.dropoffProgressM())
              .mapToInt(Booking::seats)
              .sum();
      peak = Math.max(peak, occupied);
    }
    return Math.max(0, total - peak);
  }
}
