package com.carpool.dao;

import com.carpool.model.DriverDocType;
import com.carpool.model.Gender;
import com.carpool.model.User;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.jdbc.core.*;
import org.springframework.stereotype.Repository;

@Repository
public class UserJdbcDao extends BaseJdbcDao implements UserDao {
  public UserJdbcDao(JdbcTemplate j) {
    super(j);
  }

  private final RowMapper<User> mapper =
      (r, n) -> {
        String docType = r.getString("driver_doc_type");
        Timestamp verifiedAt = r.getTimestamp("driver_verified_at");
        String genderStr = r.getString("gender");
        Gender gender = genderStr == null ? Gender.OTHER : Gender.valueOf(genderStr);
        return new User(
            r.getLong("id"),
            r.getString("name"),
            r.getString("email"),
            r.getString("phone"),
            r.getString("password_hash"),
            gender,
            r.getBoolean("driver_verified"),
            docType == null ? null : DriverDocType.valueOf(docType),
            r.getString("driver_doc_masked"),
            r.getString("driver_doc_ref"),
            verifiedAt == null ? null : verifiedAt.toLocalDateTime());
      };

  public Optional<User> findById(long id) {
    return jdbc.query("SELECT * FROM users WHERE id=?", mapper, id).stream().findFirst();
  }

  public Optional<User> findByEmail(String email) {
    return jdbc.query("SELECT * FROM users WHERE email=?", mapper, email).stream().findFirst();
  }

  public long create(String n, String e, String p, String h, Gender gender) {
    return insert(
        "INSERT INTO users(name,email,phone,password_hash,gender) VALUES(?,?,?,?,?)",
        n,
        e,
        p,
        h,
        gender == null ? Gender.OTHER.name() : gender.name());
  }

  public void updateGender(long id, Gender gender) {
    jdbc.update(
        "UPDATE users SET gender=? WHERE id=?",
        gender == null ? Gender.OTHER.name() : gender.name(),
        id);
  }

  public void verifyDriver(
      long id,
      DriverDocType docType,
      String maskedNumber,
      String referenceId,
      LocalDateTime verifiedAt) {
    jdbc.update(
        "UPDATE users SET driver_verified=TRUE, driver_doc_type=?, driver_doc_masked=?,"
            + " driver_doc_ref=?, driver_verified_at=? WHERE id=?",
        docType.name(),
        maskedNumber,
        referenceId,
        Timestamp.valueOf(verifiedAt),
        id);
  }

  public long count() {
    return jdbc.queryForObject("SELECT COUNT(*) FROM users", Long.class);
  }
}
