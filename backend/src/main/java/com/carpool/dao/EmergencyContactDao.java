package com.carpool.dao;

import com.carpool.model.EmergencyContact;
import java.util.List;
import java.util.Optional;

public interface EmergencyContactDao {
  List<EmergencyContact> findByUser(long userId);

  Optional<EmergencyContact> findById(long id);

  long create(long userId, String name, String phone, String relation);

  void delete(long id);
}
