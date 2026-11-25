package com.carpool.service;

import com.carpool.dao.UserDao;
import com.carpool.dto.Api.*;
import com.carpool.exception.BadRequestException;
import com.carpool.exception.NotFoundException;
import com.carpool.model.DriverDocType;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class DriverVerificationService {
  private static final Pattern AADHAAR = Pattern.compile("^[2-9]\\d{11}$");
  private static final Pattern PAN = Pattern.compile("^[A-Z]{5}\\d{4}[A-Z]$");
  private static final Pattern PASSPORT = Pattern.compile("^[A-Z]\\d{7}$");
  private static final Pattern DRIVING_LICENSE = Pattern.compile("^[A-Z]{2}\\d{13}$");
  private static final String DEMO_MODE = "DEMO_INDIA_GOVT_API";
  private static final Logger log = LoggerFactory.getLogger(DriverVerificationService.class);

  private final UserDao users;

  public DriverVerificationService(UserDao users) {
    this.users = users;
  }

  public DriverVerificationView verify(long userId, VerifyDriverId req) {
    var user = users.findById(userId).orElseThrow(() -> new NotFoundException("Account not found"));
    String normalized = normalize(req.docNumber());
    validateFormat(req.docType(), normalized);
    String masked = mask(req.docType(), normalized);
    String holder =
        req.holderName() != null && !req.holderName().isBlank()
            ? req.holderName().trim()
            : user.name();
    String refId =
        "DEMO-"
            + req.docType().name()
            + "-"
            + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
    LocalDateTime verifiedAt = LocalDateTime.now();
    users.verifyDriver(userId, req.docType(), masked, refId, verifiedAt);
    log.info(
        "Demo India Govt ID verification succeeded user={} type={} ref={}",
        userId,
        req.docType(),
        refId);
    return new DriverVerificationView(
        true,
        req.docType(),
        masked,
        holder,
        refId,
        verifiedAt,
        DEMO_MODE,
        "Verified via Demo India Govt. ID Gateway (UIDAI / DigiLocker / Parivahan simulation)");
  }

  public DriverVerificationView status(long userId) {
    var user = users.findById(userId).orElseThrow(() -> new NotFoundException("Account not found"));
    if (!user.driverVerified()) {
      return new DriverVerificationView(
          false, null, null, user.name(), null, null, DEMO_MODE, "Driver ID not verified yet");
    }
    return new DriverVerificationView(
        true,
        user.driverDocType(),
        user.driverDocMasked(),
        user.name(),
        user.driverDocRef(),
        user.driverVerifiedAt(),
        DEMO_MODE,
        "Verified via Demo India Govt. ID Gateway");
  }

  static String normalize(String raw) {
    if (raw == null) return "";
    return raw.trim().toUpperCase(Locale.ROOT).replaceAll("[\\s-]+", "");
  }

  static void validateFormat(DriverDocType type, String normalized) {
    boolean valid =
        switch (type) {
          case AADHAAR -> AADHAAR.matcher(normalized).matches();
          case PAN -> PAN.matcher(normalized).matches();
          case PASSPORT -> PASSPORT.matcher(normalized).matches();
          case DRIVING_LICENSE -> DRIVING_LICENSE.matcher(normalized).matches();
        };
    if (!valid) {
      String hint =
          switch (type) {
            case AADHAAR -> "Aadhaar must be 12 digits and cannot start with 0 or 1";
            case PAN -> "PAN must follow the 10-character format (e.g. ABCDE1234F)";
            case PASSPORT -> "Indian Passport must be 1 letter followed by 7 digits (e.g. Z1234567)";
            case DRIVING_LICENSE ->
                "Driving License must be 2 state letters followed by 13 digits (e.g."
                    + " PB1120200012345)";
          };
      throw new BadRequestException(hint);
    }
  }

  static String mask(DriverDocType type, String normalized) {
    return switch (type) {
      case AADHAAR -> "XXXX-XXXX-" + normalized.substring(8);
      case PAN -> normalized.substring(0, 2) + "XXXXXX" + normalized.substring(8);
      case PASSPORT -> normalized.charAt(0) + "****" + normalized.substring(5);
      case DRIVING_LICENSE -> normalized.substring(0, 4) + "*******" + normalized.substring(11);
    };
  }
}
