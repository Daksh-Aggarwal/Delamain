package com.carpool.dto;

import com.carpool.model.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.List;

public final class Api {
  private Api() {}

  public record Register(
      @NotBlank @Size(max = 100) String name,
      @NotBlank @Email @Size(max = 150) String email,
      @Size(max = 20) String phone,
      @NotBlank @Size(min = 8, max = 72) String password) {}

  public record Login(@NotBlank @Email String email, @NotBlank String password) {}

  public record UserView(long id, String name, String email, String phone) {
    public static UserView of(User u) {
      return new UserView(u.id(), u.name(), u.email(), u.phone());
    }
  }

  public record Auth(String token, UserView user) {}

  public record Point(
      @NotNull @DecimalMin("-90") @DecimalMax("90") Double lat,
      @NotNull @DecimalMin("-180") @DecimalMax("180") Double lng,
      @Size(max = 200) String label) {}

  public record CreateTrip(
      @NotBlank @Size(max = 200) String originLabel,
      @NotBlank @Size(max = 200) String destLabel,
      @NotNull @Future LocalDateTime departureTime,
      @Min(1) @Max(6) int seats,
      @NotNull @DecimalMin("0.01") @DecimalMax("99999999.99") BigDecimal totalPrice,
      @NotNull @Size(min = 2, max = 5) List<@NotNull @Valid Point> points) {}

  public record Search(
      @NotNull @Valid Point pickup,
      @NotNull @Valid Point dropoff,
      @NotNull LocalDate date,
      @Min(1) @Max(6) int seats) {}

  public record RequestBooking(
      @NotNull @Valid Point pickup, @NotNull @Valid Point dropoff, @Min(1) @Max(6) int seats) {}

  public record TripDetail(Trip trip, List<TripPoint> points, int seatsLeft, long pendingCount) {}

  public record TripMatch(
      Trip trip,
      String driverName,
      double pickupProgressM,
      double dropoffProgressM,
      double pickupOffsetM,
      double dropoffOffsetM,
      BigDecimal fare,
      int seatsLeft) {}

  public record BookingView(Booking booking, Trip trip) {}
}
