package com.carpool.dao;

import com.carpool.model.DriverDocType;
import com.carpool.model.Gender;
import com.carpool.model.User;
import java.time.LocalDateTime;
import java.util.Optional;

public interface UserDao {
  Optional<User> findById(long id);

  Optional<User> findByEmail(String email);

  long create(String name, String email, String phone, String hash, Gender gender);

  default long create(String name, String email, String phone, String hash) {
    return create(name, email, phone, hash, Gender.OTHER);
  }

  void updateGender(long id, Gender gender);

  void verifyDriver(
      long id,
      DriverDocType docType,
      String maskedNumber,
      String referenceId,
      LocalDateTime verifiedAt);

  long count();
}
