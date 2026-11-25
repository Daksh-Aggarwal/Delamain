package com.carpool.dao;

import com.carpool.model.Review;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

@Repository
public class ReviewJdbcDao extends BaseJdbcDao implements ReviewDao {
  public ReviewJdbcDao(JdbcTemplate j) {
    super(j);
  }

  private static final String SELECT =
      "SELECT r.*, u1.name AS reviewer_name, u2.name AS reviewee_name "
          + "FROM reviews r "
          + "JOIN users u1 ON u1.id = r.reviewer_id "
          + "JOIN users u2 ON u2.id = r.reviewee_id ";

  private final RowMapper<Review> mapper =
      (r, n) ->
          new Review(
              r.getLong("id"),
              r.getLong("trip_id"),
              r.getLong("reviewer_id"),
              r.getString("reviewer_name"),
              r.getLong("reviewee_id"),
              r.getString("reviewee_name"),
              r.getInt("rating"),
              r.getString("comment"),
              r.getTimestamp("created_at").toLocalDateTime());

  public long create(long tripId, long reviewerId, long revieweeId, int rating, String comment) {
    return insert(
        "INSERT INTO reviews(trip_id, reviewer_id, reviewee_id, rating, comment) VALUES(?,?,?,?,?)",
        tripId,
        reviewerId,
        revieweeId,
        rating,
        comment);
  }

  public Optional<Review> findById(long id) {
    return jdbc.query(SELECT + "WHERE r.id=?", mapper, id).stream().findFirst();
  }

  public List<Review> findByReviewee(long revieweeId) {
    return jdbc.query(
        SELECT + "WHERE r.reviewee_id=? ORDER BY r.created_at DESC", mapper, revieweeId);
  }

  public List<Review> findByTrip(long tripId) {
    return jdbc.query(SELECT + "WHERE r.trip_id=? ORDER BY r.created_at DESC", mapper, tripId);
  }

  public boolean hasReviewed(long tripId, long reviewerId, long revieweeId) {
    Integer count =
        jdbc.queryForObject(
            "SELECT COUNT(*) FROM reviews WHERE trip_id=? AND reviewer_id=? AND reviewee_id=?",
            Integer.class,
            tripId,
            reviewerId,
            revieweeId);
    return count != null && count > 0;
  }

  public double getAverageRating(long revieweeId) {
    Double avg =
        jdbc.queryForObject(
            "SELECT COALESCE(AVG(rating), 0.0) FROM reviews WHERE reviewee_id=?",
            Double.class,
            revieweeId);
    return avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0;
  }

  public int countReviews(long revieweeId) {
    Integer count =
        jdbc.queryForObject(
            "SELECT COUNT(*) FROM reviews WHERE reviewee_id=?", Integer.class, revieweeId);
    return count != null ? count : 0;
  }
}
