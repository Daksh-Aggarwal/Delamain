package com.carpool.service;

import com.carpool.dao.*;
import com.carpool.dto.Api.*;
import com.carpool.exception.*;
import com.carpool.model.*;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class SafetyService {
  private static final int MAX_CONTACTS = 3;
  private static final List<SosHelpline> INDIA_HELPLINES =
      List.of(
          new SosHelpline("National Emergency", "112"),
          new SosHelpline("Police", "100"),
          new SosHelpline("Women Helpline", "1091"),
          new SosHelpline("Ambulance", "108"));
  private static final Logger log = LoggerFactory.getLogger(SafetyService.class);

  private final EmergencyContactDao contacts;
  private final SosAlertDao alerts;
  private final BookingDao bookings;
  private final TripDao trips;

  public SafetyService(
      EmergencyContactDao contacts, SosAlertDao alerts, BookingDao bookings, TripDao trips) {
    this.contacts = contacts;
    this.alerts = alerts;
    this.bookings = bookings;
    this.trips = trips;
  }

  public List<EmergencyContact> listContacts(long userId) {
    return contacts.findByUser(userId);
  }

  public EmergencyContact addContact(long userId, CreateEmergencyContact req) {
    List<EmergencyContact> existing = contacts.findByUser(userId);
    if (existing.size() >= MAX_CONTACTS) {
      throw new ConflictException("You can save up to " + MAX_CONTACTS + " emergency contacts");
    }
    String relation =
        req.relation() == null || req.relation().isBlank() ? null : req.relation().trim();
    long id = contacts.create(userId, req.name().trim(), req.phone().trim(), relation);
    return contacts
        .findById(id)
        .orElseThrow(() -> new NotFoundException("Emergency contact not found"));
  }

  public void deleteContact(long userId, long contactId) {
    var contact =
        contacts
            .findById(contactId)
            .orElseThrow(() -> new NotFoundException("Emergency contact not found"));
    if (contact.userId() != userId) {
      throw new ForbiddenException("You cannot remove another user's emergency contact");
    }
    contacts.delete(contactId);
  }

  public List<SosAlert> listAlerts(long userId) {
    return alerts.findByUser(userId);
  }

  public SosDispatchView triggerSos(long userId, TriggerSos req) {
    Long tripId = req.tripId();
    Long bookingId = req.bookingId();
    Double lat = req.lat();
    Double lng = req.lng();

    if (bookingId != null) {
      var booking =
          bookings
              .findById(bookingId)
              .orElseThrow(() -> new NotFoundException("Booking " + bookingId + " not found"));
      if (booking.riderId() != userId) {
        throw new ForbiddenException("You can only trigger SOS for your own booking");
      }
      if (tripId == null) tripId = booking.tripId();
      if (lat == null) lat = booking.pickupLat();
      if (lng == null) lng = booking.pickupLng();
    }

    String driverName = null;
    String routeLabel = null;
    if (tripId != null) {
      final Long resolvedTripId = tripId;
      var trip =
          trips
              .findById(resolvedTripId)
              .orElseThrow(() -> new NotFoundException("Trip " + resolvedTripId + " not found"));
      driverName = trip.driverName();
      routeLabel = trip.originLabel() + " -> " + trip.destLabel();
    }

    String note = req.note() == null || req.note().isBlank() ? null : req.note().trim();
    long alertId = alerts.create(userId, tripId, bookingId, lat, lng, note);
    var alert =
        alerts
            .findById(alertId)
            .orElseThrow(() -> new NotFoundException("SOS alert not found"));
    List<EmergencyContact> notified = contacts.findByUser(userId);

    log.warn(
        "SOS ALERT TRIGGERED id={} user={} trip={} booking={} lat={} lng={} contactsNotified={}",
        alertId,
        userId,
        tripId,
        bookingId,
        lat,
        lng,
        notified.size());

    String summary =
        notified.isEmpty()
            ? "SOS alert recorded. No saved emergency contacts — use the quick-dial helplines"
                + " below."
            : "SOS alert recorded and dispatched (demo SMS) to "
                + notified.size()
                + (notified.size() == 1 ? " emergency contact." : " emergency contacts.");

    return new SosDispatchView(alert, notified, INDIA_HELPLINES, driverName, routeLabel, summary);
  }

  public SosAlert resolveSos(long userId, long alertId) {
    var alert =
        alerts
            .findById(alertId)
            .orElseThrow(() -> new NotFoundException("SOS alert " + alertId + " not found"));
    if (alert.userId() != userId) {
      throw new ForbiddenException("You can only resolve your own SOS alert");
    }
    if (alert.status() == SosStatus.RESOLVED) {
      throw new ConflictException("This SOS alert is already resolved");
    }
    alerts.resolve(alertId);
    log.info("SOS alert resolved id={} user={}", alertId, userId);
    return alerts
        .findById(alertId)
        .orElseThrow(() -> new NotFoundException("SOS alert " + alertId + " not found"));
  }
}
