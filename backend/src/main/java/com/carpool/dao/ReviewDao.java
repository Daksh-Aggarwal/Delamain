package com.carpool.dao;

import com.carpool.model.Review;
import java.util.List;
import java.util.Optional;

public interface ReviewDao {
  long create(long tripId, long reviewerId, long revieweeId, int rating, String comment);

  Optional<Review> findById(long id);

  List<Review> findByReviewee(long revieweeId);

  List<Review> findByTrip(long tripId);

  boolean hasReviewed(long tripId, long reviewerId, long revieweeId);

  double getAverageRating(long revieweeId);

  int countReviews(long revieweeId);
}
