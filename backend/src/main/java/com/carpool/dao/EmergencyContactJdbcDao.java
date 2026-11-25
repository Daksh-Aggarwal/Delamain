package com.carpool.dao;

import com.carpool.model.EmergencyContact;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class EmergencyContactJdbcDao extends BaseJdbcDao implements EmergencyContactDao {
  public EmergencyContactJdbcDao(JdbcTemplate j) {
    super(j);
  }

  private final RowMapper<EmergencyContact> mapper =
      (r, n) ->
          new EmergencyContact(
              r.getLong("id"),
              r.getLong("user_id"),
              r.getString("name"),
              r.getString("phone"),
              r.getString("relation"));

  @Override
  public List<EmergencyContact> findByUser(long userId) {
    return jdbc.query(
        "SELECT * FROM emergency_contacts WHERE user_id=? ORDER BY id ASC", mapper, userId);
  }

  @Override
  public Optional<EmergencyContact> findById(long id) {
    return jdbc.query("SELECT * FROM emergency_contacts WHERE id=?", mapper, id).stream()
        .findFirst();
  }

  @Override
  public long create(long userId, String name, String phone, String relation) {
    return insert(
        "INSERT INTO emergency_contacts(user_id,name,phone,relation) VALUES(?,?,?,?)",
        userId,
        name,
        phone,
        relation);
  }

  @Override
  public void delete(long id) {
    jdbc.update("DELETE FROM emergency_contacts WHERE id=?", id);
  }
}
