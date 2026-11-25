package com.carpool.dao;

import com.carpool.model.SosAlert;
import com.carpool.model.SosStatus;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class SosAlertJdbcDao extends BaseJdbcDao implements SosAlertDao {
  public SosAlertJdbcDao(JdbcTemplate j) {
    super(j);
  }

  private final RowMapper<SosAlert> mapper =
      (r, n) -> {
        long tripRaw = r.getLong("trip_id");
        Long tripId = r.wasNull() ? null : tripRaw;
        long bookingRaw = r.getLong("booking_id");
        Long bookingId = r.wasNull() ? null : bookingRaw;
        double latRaw = r.getDouble("lat");
        Double lat = r.wasNull() ? null : latRaw;
        double lngRaw = r.getDouble("lng");
        Double lng = r.wasNull() ? null : lngRaw;
        Timestamp resolved = r.getTimestamp("resolved_at");
        return new SosAlert(
            r.getLong("id"),
            r.getLong("user_id"),
            tripId,
            bookingId,
            lat,
            lng,
            r.getString("note"),
            SosStatus.valueOf(r.getString("status")),
            r.getTimestamp("created_at").toLocalDateTime(),
            resolved == null ? null : resolved.toLocalDateTime());
      };

  @Override
  public Optional<SosAlert> findById(long id) {
    return jdbc.query("SELECT * FROM sos_alerts WHERE id=?", mapper, id).stream().findFirst();
  }

  @Override
  public List<SosAlert> findByUser(long userId) {
    return jdbc.query(
        "SELECT * FROM sos_alerts WHERE user_id=? ORDER BY created_at DESC, id DESC",
        mapper,
        userId);
  }

  @Override
  public long create(
      long userId, Long tripId, Long bookingId, Double lat, Double lng, String note) {
    return insert(
        "INSERT INTO sos_alerts(user_id,trip_id,booking_id,lat,lng,note) VALUES(?,?,?,?,?,?)",
        userId,
        tripId,
        bookingId,
        lat,
        lng,
        note);
  }

  @Override
  public void resolve(long id) {
    jdbc.update(
        "UPDATE sos_alerts SET status='RESOLVED', resolved_at=CURRENT_TIMESTAMP WHERE id=?", id);
  }
}
