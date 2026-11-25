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

  public void completeAcceptedForTrip(long t) {
    jdbc.update("UPDATE bookings SET status='COMPLETED' WHERE trip_id=? AND status='ACCEPTED'", t);
  }

  public double calculateEcoSavingsKg(long userId) {
    // Rider savings: 0.12 kg CO2 per km per seat
    Double riderKg =
        jdbc.queryForObject(
            "SELECT COALESCE(SUM((dropoff_progress_m - pickup_progress_m) / 1000.0 * seats * 0.12), 0.0) "
                + "FROM bookings WHERE rider_id=? AND status IN ('ACCEPTED', 'COMPLETED')",
            Double.class,
            userId);

    // Driver savings: passengers transported * distance * 0.12 kg CO2/km
    Double driverKg =
        jdbc.queryForObject(
            "SELECT COALESCE(SUM((b.dropoff_progress_m - b.pickup_progress_m) / 1000.0 * b.seats * 0.12), 0.0) "
                + "FROM bookings b JOIN trips t ON t.id=b.trip_id WHERE t.driver_id=? AND b.status IN ('ACCEPTED', 'COMPLETED')",
            Double.class,
            userId);

    double total = (riderKg != null ? riderKg : 0.0) + (driverKg != null ? driverKg : 0.0);
    return Math.round(total * 100.0) / 100.0;
  }

  public int countCompletedRides(long userId) {
    Integer asRider =
        jdbc.queryForObject(
            "SELECT COUNT(*) FROM bookings WHERE rider_id=? AND status='COMPLETED'",
            Integer.class,
            userId);
    Integer asDriver =
        jdbc.queryForObject(
            "SELECT COUNT(*) FROM trips WHERE driver_id=? AND status='COMPLETED'",
            Integer.class,
            userId);
    return (asRider != null ? asRider : 0) + (asDriver != null ? asDriver : 0);
  }
}
