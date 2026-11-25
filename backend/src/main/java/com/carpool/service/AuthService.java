package com.carpool.service;

import com.carpool.dao.BookingDao;
import com.carpool.dao.ReviewDao;
import com.carpool.dao.UserDao;
import com.carpool.dto.Api.*;
import com.carpool.exception.*;
import com.carpool.model.Gender;
import com.carpool.security.JwtService;
import java.util.Locale;
import org.slf4j.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
  private final UserDao users;
  private final PasswordEncoder passwords;
  private final JwtService jwt;
  private final ReviewDao reviews;
  private final BookingDao bookings;
  private static final Logger log = LoggerFactory.getLogger(AuthService.class);

  public AuthService(
      UserDao u, PasswordEncoder p, JwtService j, ReviewDao r, BookingDao b) {
    users = u;
    passwords = p;
    jwt = j;
    reviews = r;
    bookings = b;
  }

  public Auth register(Register r) {
    if (r.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
      throw new BadRequestException("Password must be at most 72 UTF-8 bytes");
    String email = r.email().trim().toLowerCase(Locale.ROOT);
    if (users.findByEmail(email).isPresent())
      throw new ConflictException("An account with this email already exists");
    long id =
        users.create(
            r.name().trim(),
            email,
            r.phone(),
            passwords.encode(r.password()),
            r.gender() == null ? Gender.OTHER : r.gender());
    log.info("User registered id={}", id);
    return new Auth(jwt.issue(id), me(id));
  }

  public Auth login(Login r) {
    if (r.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
      throw new UnauthorizedException("Email or password is incorrect");
    var u =
        users
            .findByEmail(r.email().trim().toLowerCase(Locale.ROOT))
            .filter(x -> passwords.matches(r.password(), x.passwordHash()))
            .orElseThrow(() -> new UnauthorizedException("Email or password is incorrect"));
    log.info("User signed in id={}", u.id());
    return new Auth(jwt.issue(u.id()), me(u.id()));
  }

  public UserView me(long id) {
    var u = users.findById(id).orElseThrow(() -> new NotFoundException("Account not found"));
    double rating = reviews.getAverageRating(id);
    int reviewCount = reviews.countReviews(id);
    double co2 = bookings.calculateEcoSavingsKg(id);
    int completed = bookings.countCompletedRides(id);
    return UserView.of(u, rating, reviewCount, co2, completed);
  }

  public UserView updateGender(long id, Gender gender) {
    users.findById(id).orElseThrow(() -> new NotFoundException("Account not found"));
    users.updateGender(id, gender);
    log.info("User gender updated id={} gender={}", id, gender);
    return me(id);
  }
}
