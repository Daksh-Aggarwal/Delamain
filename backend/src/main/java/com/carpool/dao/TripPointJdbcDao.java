package com.carpool.dao;

import com.carpool.model.TripPoint;
import java.util.*;
import org.springframework.jdbc.core.*;
import org.springframework.stereotype.Repository;

@Repository
public class TripPointJdbcDao extends BaseJdbcDao implements TripPointDao {
  public TripPointJdbcDao(JdbcTemplate j) {
    super(j);
  }

  public List<TripPoint> findByTrip(long t) {
    return jdbc.query(
        "SELECT * FROM trip_points WHERE trip_id=? ORDER BY seq",
        (r, n) ->
            new TripPoint(
                r.getLong("id"),
                r.getLong("trip_id"),
                r.getInt("seq"),
                r.getDouble("lat"),
                r.getDouble("lng"),
                r.getDouble("cum_dist_m")),
        t);
  }

  public void create(long t, int s, double a, double b, double c) {
    jdbc.update(
        "INSERT INTO trip_points(trip_id,seq,lat,lng,cum_dist_m) VALUES(?,?,?,?,?)", t, s, a, b, c);
  }
}
