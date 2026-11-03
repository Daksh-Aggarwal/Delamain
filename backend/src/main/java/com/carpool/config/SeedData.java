package com.carpool.config;

import com.carpool.dao.*;
import com.carpool.dto.Api.*;
import com.carpool.model.BookingStatus;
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

  public SeedData(UserDao u, PasswordEncoder p, TripService t, BookingService b) {
    users = u;
    passwords = p;
    trips = t;
    bookings = b;
  }

  @Override
  @Transactional
  public void run(String... args) {
    if (users.count() > 0) return;
    String hash = passwords.encode("password123");
    long driver = users.create("Arjun Malhotra", "arjun@ridealong.test", "9876500001", hash);
    long rider = users.create("Meera Sharma", "meera@ridealong.test", "9876500002", hash);
    long other = users.create("Kabir Singh", "kabir@ridealong.test", "9876500003", hash);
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
                    new Point(28.6139, 77.2090, "Delhi"))));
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
                new Point(30.7333, 76.7794, "Chandigarh"))));
    var b =
        bookings.create(
            other,
            t.trip().id(),
            new RequestBooking(
                new Point(30.4830, 76.5930, "Rajpura"), new Point(30.3782, 76.7767, "Ambala"), 1));
    bookings.transition(driver, b.id(), BookingStatus.ACCEPTED);
  }
}
