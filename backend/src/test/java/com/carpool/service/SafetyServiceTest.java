package com.carpool.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.carpool.dao.*;
import com.carpool.dto.Api.*;
import com.carpool.exception.*;
import com.carpool.model.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class SafetyServiceTest {
  @Test
  void enforcesEmergencyContactLimit() {
    EmergencyContactDao contacts = mock(EmergencyContactDao.class);
    when(contacts.findByUser(1L))
        .thenReturn(
            List.of(
                new EmergencyContact(1, 1, "Mom", "9876500010", "Parent"),
                new EmergencyContact(2, 1, "Dad", "9876500011", "Parent"),
                new EmergencyContact(3, 1, "Sister", "9876500012", "Sibling")));
    var service =
        new SafetyService(
            contacts, mock(SosAlertDao.class), mock(BookingDao.class), mock(TripDao.class));

    assertThrows(
        ConflictException.class,
        () ->
            service.addContact(1L, new CreateEmergencyContact("Friend", "9876500013", "Friend")));
    verify(contacts, never()).create(anyLong(), anyString(), anyString(), any());
  }

  @Test
  void triggersSosWithBookingFallbackCoordinatesAndContacts() {
    EmergencyContactDao contacts = mock(EmergencyContactDao.class);
    SosAlertDao alerts = mock(SosAlertDao.class);
    BookingDao bookings = mock(BookingDao.class);
    TripDao trips = mock(TripDao.class);

    var booking =
        new Booking(
            5L,
            9L,
            1L,
            "Meera",
            "Rajpura",
            30.4830,
            76.5930,
            "Ambala",
            30.3782,
            76.7767,
            1000,
            25000,
            1,
            BigDecimal.TEN,
            BookingStatus.ACCEPTED);
    var trip =
        new Trip(
            9L,
            2L,
            "Arjun",
            true,
            "Patiala",
            "Delhi",
            LocalDateTime.now().plusHours(2),
            3,
            BigDecimal.valueOf(780),
            240000,
            TripStatus.OPEN);
    var savedAlert =
        new SosAlert(
            42L,
            1L,
            9L,
            5L,
            30.4830,
            76.5930,
            "Driver took an unexpected detour",
            SosStatus.ACTIVE,
            LocalDateTime.now(),
            null);

    when(bookings.findById(5L)).thenReturn(Optional.of(booking));
    when(trips.findById(9L)).thenReturn(Optional.of(trip));
    when(alerts.create(1L, 9L, 5L, 30.4830, 76.5930, "Driver took an unexpected detour"))
        .thenReturn(42L);
    when(alerts.findById(42L)).thenReturn(Optional.of(savedAlert));
    when(contacts.findByUser(1L))
        .thenReturn(List.of(new EmergencyContact(1, 1, "Mom", "9876500010", "Parent")));

    var service = new SafetyService(contacts, alerts, bookings, trips);
    var res =
        service.triggerSos(
            1L, new TriggerSos(5L, null, null, null, "Driver took an unexpected detour"));

    assertEquals(42L, res.alert().id());
    assertEquals("Arjun", res.driverName());
    assertEquals("Patiala -> Delhi", res.routeLabel());
    assertEquals(1, res.contactsNotified().size());
    assertEquals(4, res.helplines().size());
  }
}
