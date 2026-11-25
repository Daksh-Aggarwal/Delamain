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
      @NotBlank @Size(min = 8, max = 72) String password,
      Gender gender) {
    public Register(String name, String email, String phone, String password) {
      this(name, email, phone, password, Gender.OTHER);
    }
  }

  public record Login(@NotBlank @Email String email, @NotBlank String password) {}

  public record UpdateGender(@NotNull Gender gender) {}

  public record UserView(
      long id,
      String name,
      String email,
      String phone,
      Gender gender,
      boolean driverVerified,
      DriverDocType driverDocType,
      String driverDocMasked,
      LocalDateTime driverVerifiedAt,
      double averageRating,
      int totalReviews,
      double co2SavedKg,
      int completedRides) {
    public static UserView of(User u, double rating, int reviews, double co2, int completed) {
      return new UserView(
          u.id(),
          u.name(),
          u.email(),
          u.phone(),
          u.gender(),
          u.driverVerified(),
          u.driverDocType(),
          u.driverDocMasked(),
          u.driverVerifiedAt(),
          rating,
          reviews,
          co2,
          completed);
    }

    public static UserView of(User u) {
      return of(u, 0.0, 0, 0.0, 0);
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
      @NotNull @Size(min = 2, max = 5) List<@NotNull @Valid Point> points,
      Boolean womenOnly,
      @Size(max = 100) String vehicleModel,
      @Size(max = 30) String vehicleNumber,
      LuggageCapacity luggageCapacity,
      Boolean musicAllowed,
      Boolean acAvailable,
      Boolean noSmoking,
      Boolean petsAllowed) {
    public CreateTrip(
        String originLabel,
        String destLabel,
        LocalDateTime departureTime,
        int seats,
        BigDecimal totalPrice,
        List<Point> points) {
      this(
          originLabel,
          destLabel,
          departureTime,
          seats,
          totalPrice,
          points,
          false,
          null,
          null,
          LuggageCapacity.SMALL,
          true,
          true,
          true,
          false);
    }
  }

  public record Search(
      @NotNull @Valid Point pickup,
      @NotNull @Valid Point dropoff,
      @NotNull LocalDate date,
      @Min(1) @Max(6) int seats) {}

  public record RequestBooking(
      @NotNull @Valid Point pickup, @NotNull @Valid Point dropoff, @Min(1) @Max(6) int seats) {}

  public record TripDetail(
      Trip trip,
      List<TripPoint> points,
      int seatsLeft,
      long pendingCount,
      double driverRating,
      int driverReviewCount,
      double co2SavingsEstimatedKg) {
    public TripDetail(Trip trip, List<TripPoint> points, int seatsLeft, long pendingCount) {
      this(trip, points, seatsLeft, pendingCount, 0.0, 0, 0.0);
    }
  }

  public record TripMatch(
      Trip trip,
      String driverName,
      double pickupProgressM,
      double dropoffProgressM,
      double pickupOffsetM,
      double dropoffOffsetM,
      BigDecimal fare,
      int seatsLeft,
      double driverRating,
      int driverReviewCount,
      double co2SavingsKg) {
    public TripMatch(
        Trip trip,
        String driverName,
        double pickupProgressM,
        double dropoffProgressM,
        double pickupOffsetM,
        double dropoffOffsetM,
        BigDecimal fare,
        int seatsLeft) {
      this(
          trip,
          driverName,
          pickupProgressM,
          dropoffProgressM,
          pickupOffsetM,
          dropoffOffsetM,
          fare,
          seatsLeft,
          0.0,
          0,
          0.0);
    }
  }

  public record BookingView(Booking booking, Trip trip) {}

  public record VerifyDriverId(
      @NotNull DriverDocType docType,
      @NotBlank @Size(min = 6, max = 32) String docNumber,
      @Size(max = 100) String holderName) {}

  public record DriverVerificationView(
      boolean verified,
      DriverDocType docType,
      String maskedNumber,
      String holderName,
      String referenceId,
      LocalDateTime verifiedAt,
      String mode,
      String message) {}

  public record CreateEmergencyContact(
      @NotBlank @Size(max = 100) String name,
      @NotBlank @Size(min = 6, max = 20) String phone,
      @Size(max = 40) String relation) {}

  public record TriggerSos(
      Long bookingId,
      Long tripId,
      @DecimalMin("-90") @DecimalMax("90") Double lat,
      @DecimalMin("-180") @DecimalMax("180") Double lng,
      @Size(max = 300) String note) {}

  public record SosHelpline(String label, String number) {}

  public record SosDispatchView(
      SosAlert alert,
      List<EmergencyContact> contactsNotified,
      List<SosHelpline> helplines,
      String driverName,
      String routeLabel,
      String message) {}

  public record CreateReview(
      @NotNull Long tripId,
      @NotNull Long revieweeId,
      @Min(1) @Max(5) int rating,
      @Size(max = 500) String comment) {}

  public record ReviewSummaryView(
      double averageRating, int totalReviews, List<Review> reviews) {}

  public record ShareTripView(
      long tripId,
      String shareText,
      String driverName,
      String origin,
      String destination,
      LocalDateTime departureTime,
      String vehicleDetails,
      TripStatus status,
      double co2SavingsEstimatedKg) {}
}
