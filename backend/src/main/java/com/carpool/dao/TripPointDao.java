package com.carpool.dao;

import com.carpool.model.TripPoint;
import java.util.List;

public interface TripPointDao {
  List<TripPoint> findByTrip(long trip);

  void create(long trip, int seq, double lat, double lng, double cumulative);
}
