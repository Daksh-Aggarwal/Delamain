package com.carpool.dao;

import com.carpool.dto.Api.CreateTrip;
import com.carpool.model.*;
import java.time.LocalDate;
import java.util.*;
import org.springframework.jdbc.core.*;
import org.springframework.stereotype.Repository;

@Repository
public class TripJdbcDao extends BaseJdbcDao implements TripDao {
  public TripJdbcDao(JdbcTemplate j) {
    super(j);
  }

  private static final String SELECT =
      "SELECT t.*,u.name AS driver_name FROM trips t JOIN users u ON u.id=t.driver_id ";
  private final RowMapper<Trip> mapper =
      (r, n) ->
          new Trip(
              r.getLong("id"),
              r.getLong("driver_id"),
              r.getString("driver_name"),
              r.getString("origin_label"),
              r.getString("dest_label"),
              r.getTimestamp("departure_time").toLocalDateTime(),
              r.getInt("seats_total"),
              r.getBigDecimal("total_price"),
              r.getDouble("route_length_m"),
              TripStatus.valueOf(r.getString("status")));

  public Optional<Trip> findById(long id) {
    return jdbc.query(SELECT + "WHERE t.id=?", mapper, id).stream().findFirst();
  }

  public Optional<Trip> lock(long id) {
    return jdbc.query(SELECT + "WHERE t.id=? FOR UPDATE", mapper, id).stream().findFirst();
  }

  public List<Trip> mine(long driver) {
    return jdbc.query(
        SELECT + "WHERE t.driver_id=? ORDER BY t.departure_time DESC", mapper, driver);
  }

  public List<Trip> search(LocalDate date, long driver) {
    return jdbc.query(
        SELECT
            + "WHERE t.status='OPEN' AND t.departure_time>=? AND t.departure_time<? AND"
            + " t.departure_time>CURRENT_TIMESTAMP AND t.driver_id<>? ORDER BY t.departure_time",
        mapper,
        date.atStartOfDay(),
        date.plusDays(1).atStartOfDay(),
        driver);
  }

  public long create(long driver, CreateTrip r, double length) {
    return insert(
        "INSERT INTO"
            + " trips(driver_id,origin_label,dest_label,departure_time,seats_total,total_price,route_length_m)"
            + " VALUES(?,?,?,?,?,?,?)",
        driver,
        r.originLabel(),
        r.destLabel(),
        r.departureTime(),
        r.seats(),
        r.totalPrice(),
        length);
  }

  public void cancel(long id) {
    jdbc.update("UPDATE trips SET status='CANCELLED' WHERE id=?", id);
  }
}
