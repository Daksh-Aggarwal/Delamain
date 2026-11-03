package com.carpool.util;

import static org.junit.jupiter.api.Assertions.*;

import com.carpool.model.*;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;

class GeoUtilTest {
  private List<TripPoint> straight() {
    double l = GeoUtil.haversine(0, 0, 0, 1);
    return List.of(new TripPoint(0, 1, 0, 0, 0, 0), new TripPoint(1, 1, 1, 0, 1, l));
  }

  @Test
  void projectsQuarterAndThreeQuarters() {
    var route = straight();
    double length = route.get(1).cumDistM();
    var p = GeoUtil.project(0, .25, route);
    var d = GeoUtil.project(0, .75, route);
    assertEquals(length * .25, p.progress(), .01);
    assertEquals(length * .75, d.progress(), .01);
    assertEquals(0, p.offset(), .01);
    assertTrue(GeoUtil.matches(p, d, 3000, 500));
  }

  @Test
  void acceptsOneKilometreButRejectsTen() {
    var route = straight();
    var end = GeoUtil.project(0, .75, route);
    assertTrue(GeoUtil.matches(GeoUtil.project(.009, .25, route), end, 3000, 500));
    assertFalse(GeoUtil.matches(GeoUtil.project(.09, .25, route), end, 3000, 500));
  }

  @Test
  void rejectsReverseDirection() {
    var r = straight();
    assertFalse(GeoUtil.matches(GeoUtil.project(0, .75, r), GeoUtil.project(0, .25, r), 3000, 500));
  }

  @Test
  void rejectsTinySegment() {
    var r = straight();
    assertFalse(
        GeoUtil.matches(GeoUtil.project(0, .5, r), GeoUtil.project(0, .5001, r), 3000, 500));
  }

  @Test
  void followsCornerInsteadOfShortcut() {
    double leg = GeoUtil.haversine(0, 0, 0, 1), second = GeoUtil.haversine(0, 1, 1, 1);
    var route =
        List.of(
            new TripPoint(0, 1, 0, 0, 0, 0),
            new TripPoint(1, 1, 1, 0, 1, leg),
            new TripPoint(2, 1, 2, 1, 1, leg + second));
    assertEquals(leg, GeoUtil.project(0, 1, route).progress(), .1);
    assertEquals(leg + second * .5, GeoUtil.project(.5, 1, route).progress(), .1);
  }

  @Test
  void handlesDuplicateRoutePoints() {
    var r = straight();
    var route = List.of(r.get(0), r.get(0), r.get(1));
    assertEquals(r.get(1).cumDistM() * .5, GeoUtil.project(0, .5, route).progress(), .1);
  }

  private Booking booking(long id, double p, double d, int seats, BookingStatus status) {
    return new Booking(
        id, 1, id, "Rider", "A", 0, 0, "B", 0, 0, p, d, seats, BigDecimal.TEN, status);
  }

  @Test
  void seatsCanBeReusedOnDisjointSegments() {
    var bs =
        List.of(
            booking(1, 0, 50, 2, BookingStatus.ACCEPTED),
            booking(2, 25, 75, 1, BookingStatus.ACCEPTED));
    assertEquals(0, GeoUtil.seatsLeft(3, bs, 30, 40));
    assertEquals(2, GeoUtil.seatsLeft(3, bs, 50, 75));
    assertEquals(3, GeoUtil.seatsLeft(3, bs, 75, 100));
  }

  @Test
  void checksEveryPickupAndHalfOpenBoundary() {
    var bs =
        List.of(
            booking(1, 0, 30, 2, BookingStatus.ACCEPTED),
            booking(2, 30, 60, 2, BookingStatus.ACCEPTED));
    assertEquals(1, GeoUtil.seatsLeft(3, bs, 10, 50));
    assertEquals(3, GeoUtil.seatsLeft(3, bs, 60, 80));
  }

  @Test
  void pendingRejectedAndCancelledDoNotConsumeSeats() {
    var bs =
        List.of(
            booking(1, 0, 100, 3, BookingStatus.PENDING),
            booking(2, 0, 100, 3, BookingStatus.REJECTED),
            booking(3, 0, 100, 3, BookingStatus.CANCELLED));
    assertEquals(3, GeoUtil.seatsLeft(3, bs, 0, 100));
  }
}
