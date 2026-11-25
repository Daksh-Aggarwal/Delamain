package com.carpool.dao;

import com.carpool.model.SosAlert;
import java.util.List;
import java.util.Optional;

public interface SosAlertDao {
  Optional<SosAlert> findById(long id);

  List<SosAlert> findByUser(long userId);

  long create(long userId, Long tripId, Long bookingId, Double lat, Double lng, String note);

  void resolve(long id);
}
