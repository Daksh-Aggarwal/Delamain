package com.carpool.dao;

import java.sql.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.*;

public abstract class BaseJdbcDao {
  protected final JdbcTemplate jdbc;

  protected BaseJdbcDao(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  protected long insert(String sql, Object... args) {
    KeyHolder key = new GeneratedKeyHolder();
    jdbc.update(
        c -> {
          PreparedStatement ps = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
          for (int i = 0; i < args.length; i++) ps.setObject(i + 1, args[i]);
          return ps;
        },
        key);
    return java.util.Objects.requireNonNull(key.getKey()).longValue();
  }
}
