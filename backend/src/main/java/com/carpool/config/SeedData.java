package com.carpool.config;

import com.carpool.dao.*;
import com.carpool.dto.Api.*;
import com.carpool.model.*;
import com.carpool.service.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = "app.seed", havingValue = "true")
public class SeedData implements CommandLineRunner {
  private final UserDao users;
  private final PasswordEncoder passwords;
  private final TripService trips;
  private final BookingService bookings;
  private final ReviewDao reviews;

  public SeedData(
      UserDao u,
      PasswordEncoder p,
      TripService t,
      BookingService b,
      ReviewDao r) {
    users = u;
    passwords = p;
    trips = t;
    bookings = b;
    reviews = r;
  }

  @Override
  @Transactional
  public void run(String... args) {
    if (users.count() > 0) return;
    String hash = passwords.encode("password123");
    long driver =
        users.create("Arjun Malhotra", "arjun@ridealong.test", "9876500001", hash, Gender.MALE);
    long rider =
        users.create("Meera Sharma", "meera@ridealong.test", "9876500002", hash, Gender.FEMALE);
    long other =
        users.create("Kabir Singh", "kabir@ridealong.test", "9876500003", hash, Gender.MALE);

    users.verifyDriver(
        driver,
        com.carpool.model.DriverDocType.DRIVING_LICENSE,
        "PB11*******2345",
        "DEMO-DRIVING_LICENSE-SEED0001",
        LocalDateTime.now().minusDays(3));
    users.verifyDriver(
        other,
        com.carpool.model.DriverDocType.AADHAAR,
        "XXXX-XXXX-4321",
        "DEMO-AADHAAR-SEED0002",
        LocalDateTime.now().minusDays(1));

    LocalDate tomorrow = LocalDate.now().plusDays(1);
    var t =
        trips.create(
            driver,
            new CreateTrip(
                "Patiala, Punjab",
                "Delhi",
                tomorrow.atTime(8, 30),
                3,
                new BigDecimal("780"),
                List.of(
                    new Point(30.3398, 76.3869, "Patiala"),
                    new Point(30.4830, 76.5930, "Rajpura"),
                    new Point(30.3782, 76.7767, "Ambala"),
                    new Point(29.3909, 76.9635, "Panipat"),
                    new Point(28.6139, 77.2090, "Delhi")),
                false,
                "Honda City (White)",
                "PB 11 AB 1234",
                LuggageCapacity.SMALL,
                true,
                true,
                true,
                false));

    trips.create(
        other,
        new CreateTrip(
            "Rajpura, Punjab",
            "Chandigarh",
            tomorrow.atTime(10, 15),
            2,
            new BigDecimal("240"),
            List.of(
                new Point(30.4830, 76.5930, "Rajpura"),
                new Point(30.6942, 76.8606, "Zirakpur"),
                new Point(30.7333, 76.7794, "Chandigarh")),
            false,
            "Hyundai Creta (Silver)",
            "CH 01 CD 5678",
            LuggageCapacity.LARGE,
            true,
            true,
            true,
            true));

    var b =
        bookings.create(
            other,
            t.trip().id(),
            new RequestBooking(
                new Point(30.4830, 76.5930, "Rajpura"),
                new Point(30.3782, 76.7767, "Ambala"),
                1));
    bookings.transition(driver, b.id(), BookingStatus.ACCEPTED);

    // Seed one completed historical trip with ratings/reviews so user profiles and cards display reviews
    var pastTripDetail =
        trips.create(
            driver,
            new CreateTrip(
                "Patiala, Punjab",
                "Chandigarh",
                LocalDateTime.now().plusDays(1).plusHours(2), // temporary future time to pass validation
                3,
                new BigDecimal("300"),
                List.of(
                    new Point(30.3398, 76.3869, "Patiala"),
                    new Point(30.4830, 76.5930, "Rajpura"),
                    new Point(30.7333, 76.7794, "Chandigarh")),
                false,
                "Honda City (White)",
                "PB 11 AB 1234",
                LuggageCapacity.SMALL,
                true,
                true,
                true,
                false));

    var pastBooking =
        bookings.create(
            rider,
            pastTripDetail.trip().id(),
            new RequestBooking(
                new Point(30.3398, 76.3869, "Patiala"),
                new Point(30.7333, 76.7794, "Chandigarh"),
                1));
    bookings.transition(driver, pastBooking.id(), BookingStatus.ACCEPTED);
    trips.completeTrip(driver, pastTripDetail.trip().id());

    reviews.create(
        pastTripDetail.trip().id(),
        rider,
        driver,
        5,
        "Super smooth driving and very courteous! On time and comfortable.");
    reviews.create(
        pastTripDetail.trip().id(),
        driver,
        rider,
        5,
        "Punctual and pleasant co-passenger. Highly recommended!");
  }
}
