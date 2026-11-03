package com.carpool.dao;

import com.carpool.model.User;
import java.util.Optional;

public interface UserDao {
  Optional<User> findById(long id);

  Optional<User> findByEmail(String email);

  long create(String name, String email, String phone, String hash);

  long count();
}
