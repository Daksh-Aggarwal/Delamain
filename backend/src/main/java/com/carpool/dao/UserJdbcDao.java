package com.carpool.dao;

import com.carpool.model.User;
import java.util.*;
import org.springframework.jdbc.core.*;
import org.springframework.stereotype.Repository;

@Repository
public class UserJdbcDao extends BaseJdbcDao implements UserDao {
  public UserJdbcDao(JdbcTemplate j) {
    super(j);
  }

  private final RowMapper<User> mapper =
      (r, n) ->
          new User(
              r.getLong("id"),
              r.getString("name"),
              r.getString("email"),
              r.getString("phone"),
              r.getString("password_hash"));

  public Optional<User> findById(long id) {
    return jdbc.query("SELECT * FROM users WHERE id=?", mapper, id).stream().findFirst();
  }

  public Optional<User> findByEmail(String email) {
    return jdbc.query("SELECT * FROM users WHERE email=?", mapper, email).stream().findFirst();
  }

  public long create(String n, String e, String p, String h) {
    return insert("INSERT INTO users(name,email,phone,password_hash) VALUES(?,?,?,?)", n, e, p, h);
  }

  public long count() {
    return jdbc.queryForObject("SELECT COUNT(*) FROM users", Long.class);
  }
}
