package com.carpool.dao;

import com.carpool.dto.Api.RequestBooking;
import com.carpool.model.*;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.jdbc.core.*;
import org.springframework.stereotype.Repository;

@Repository
public class BookingJdbcDao extends BaseJdbcDao implements BookingDao {
  public BookingJdbcDao(JdbcTemplate j) {
    super(j);
  }

  private static final String SELECT =
      "SELECT b.*,u.name AS rider_name FROM bookings b JOIN users u ON u.id=b.rider_id ";
  private final RowMapper<Booking> mapper =
      (r, n) ->
          new Booking(
              r.getLong("id"),
              r.getLong("trip_id"),
              r.getLong("rider_id"),
              r.getString("rider_name"),
              r.getString("pickup_label"),
              r.getDouble("pickup_lat"),
              r.getDouble("pickup_lng"),
              r.getString("dropoff_label"),
              r.getDouble("dropoff_lat"),
              r.getDouble("dropoff_lng"),
              r.getDouble("pickup_progress_m"),
              r.getDouble("dropoff_progress_m"),
              r.getInt("seats"),
              r.getBigDecimal("fare"),
              BookingStatus.valueOf(r.getString("status")));

  public Optional<Booking> findById(long id) {
    return jdbc.query(SELECT + "WHERE b.id=?", mapper, id).stream().findFirst();
  }

  public List<Booking> findByTrip(long id) {
    return jdbc.query(
        SELECT + "WHERE b.trip_id=? ORDER BY b.created_at DESC,b.id DESC", mapper, id);
  }

  public List<Booking> mine(long rider) {
    return jdbc.query(
        SELECT + "WHERE b.rider_id=? ORDER BY b.created_at DESC,b.id DESC", mapper, rider);
  }

  public long create(long t, long u, RequestBooking r, double p, double d, BigDecimal f) {
    return insert(
        "INSERT INTO"
            + " bookings(trip_id,rider_id,pickup_label,pickup_lat,pickup_lng,dropoff_label,dropoff_lat,dropoff_lng,pickup_progress_m,dropoff_progress_m,seats,fare)"
            + " VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
        t,
        u,
        r.pickup().label(),
        r.pickup().lat(),
        r.pickup().lng(),
        r.dropoff().label(),
        r.dropoff().lat(),
        r.dropoff().lng(),
        p,
        d,
        r.seats(),
        f);
  }

  public void status(long id, BookingStatus s) {
    jdbc.update("UPDATE bookings SET status=? WHERE id=?", s.name(), id);
  }

  public void cancelTrip(long t) {
    jdbc.update(
        "UPDATE bookings SET status='CANCELLED' WHERE trip_id=? AND status IN"
            + " ('PENDING','ACCEPTED')",
        t);
  }
}
