package com.carpool.service;

import com.carpool.dao.UserDao;
import com.carpool.dto.Api.*;
import com.carpool.exception.*;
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
  private static final Logger log = LoggerFactory.getLogger(AuthService.class);

  public AuthService(UserDao u, PasswordEncoder p, JwtService j) {
    users = u;
    passwords = p;
    jwt = j;
  }

  public Auth register(Register r) {
    if (r.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
      throw new BadRequestException("Password must be at most 72 UTF-8 bytes");
    String email = r.email().trim().toLowerCase(Locale.ROOT);
    if (users.findByEmail(email).isPresent())
      throw new ConflictException("An account with this email already exists");
    long id = users.create(r.name().trim(), email, r.phone(), passwords.encode(r.password()));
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
    return new Auth(jwt.issue(u.id()), UserView.of(u));
  }

  public UserView me(long id) {
    return UserView.of(
        users.findById(id).orElseThrow(() -> new NotFoundException("Account not found")));
  }
}
