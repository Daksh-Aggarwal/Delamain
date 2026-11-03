package com.carpool.service;

import com.carpool.dao.*;
import com.carpool.dto.Api.*;
import com.carpool.exception.*;
import com.carpool.model.*;
import com.carpool.util.GeoUtil;
import java.util.*;
import org.slf4j.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TripService {
  private final TripDao trips;
  private final TripPointDao points;
  private final BookingDao bookings;
  private static final Logger log = LoggerFactory.getLogger(TripService.class);

  public TripService(TripDao t, TripPointDao p, BookingDao b) {
    trips = t;
    points = p;
    bookings = b;
  }

  public Trip get(long id) {
    return trips.findById(id).orElseThrow(() -> new NotFoundException("Trip " + id + " not found"));
  }

  public TripDetail detail(long id) {
    var t = get(id);
    var bs = bookings.findByTrip(id);
    return new TripDetail(
        t,
        points.findByTrip(id),
        GeoUtil.seatsLeft(t.seatsTotal(), bs, 0, t.routeLengthM()),
        bs.stream().filter(b -> b.status() == BookingStatus.PENDING).count());
  }

  public List<TripDetail> mine(long user) {
    return trips.mine(user).stream().map(t -> detail(t.id())).toList();
  }

  @Transactional
  public TripDetail create(long user, CreateTrip r) {
    double length = 0;
    List<Double> distances = new ArrayList<>();
    distances.add(0.0);
    for (int i = 1; i < r.points().size(); i++) {
      var a = r.points().get(i - 1);
      var b = r.points().get(i);
      length += GeoUtil.haversine(a.lat(), a.lng(), b.lat(), b.lng());
      distances.add(length);
    }
    if (length < 500) throw new BadRequestException("Choose a route at least 500 metres long");
    long id = trips.create(user, r, length);
    for (int i = 0; i < r.points().size(); i++) {
      var p = r.points().get(i);
      points.create(id, i, p.lat(), p.lng(), distances.get(i));
    }
    log.info("Trip created id={} driver={}", id, user);
    return detail(id);
  }

  @Transactional
  public TripDetail cancel(long user, long id) {
    var t = trips.lock(id).orElseThrow(() -> new NotFoundException("Trip not found"));
    if (t.driverId() != user) throw new ForbiddenException("Only the driver can cancel this trip");
    if (t.status() != TripStatus.OPEN) throw new ConflictException("This trip is no longer open");
    trips.cancel(id);
    bookings.cancelTrip(id);
    log.info("Trip cancelled id={}", id);
    return detail(id);
  }
}
