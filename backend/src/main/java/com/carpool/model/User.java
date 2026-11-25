package com.carpool.model;

import java.time.LocalDateTime;

public record User(
    long id,
    String name,
    String email,
    String phone,
    String passwordHash,
    Gender gender,
    boolean driverVerified,
    DriverDocType driverDocType,
    String driverDocMasked,
    String driverDocRef,
    LocalDateTime driverVerifiedAt) {

  // Backward compatible 10-param constructor for existing tests and mocks
  public User(
      long id,
      String name,
      String email,
      String phone,
      String passwordHash,
      boolean driverVerified,
      DriverDocType driverDocType,
      String driverDocMasked,
      String driverDocRef,
      LocalDateTime driverVerifiedAt) {
    this(
        id,
        name,
        email,
        phone,
        passwordHash,
        Gender.OTHER,
        driverVerified,
        driverDocType,
        driverDocMasked,
        driverDocRef,
        driverVerifiedAt);
  }
}
