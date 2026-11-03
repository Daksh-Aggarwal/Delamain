package com.carpool.security;

import com.carpool.config.JwtProperties;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
  private final JwtProperties properties;
  private final ObjectMapper json;
  private final Base64.Encoder encoder = Base64.getUrlEncoder().withoutPadding();

  public JwtService(JwtProperties p, ObjectMapper j) {
    properties = p;
    json = j;
  }

  private byte[] sign(String data) {
    try {
      Mac m = Mac.getInstance("HmacSHA256");
      m.init(new SecretKeySpec(properties.secret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      return m.doFinal(data.getBytes(StandardCharsets.UTF_8));
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }

  public String issue(long id) {
    try {
      long now = Instant.now().getEpochSecond();
      String h =
          encoder.encodeToString(json.writeValueAsBytes(Map.of("alg", "HS256", "typ", "JWT")));
      String p =
          encoder.encodeToString(
              json.writeValueAsBytes(
                  Map.of(
                      "sub",
                      Long.toString(id),
                      "iat",
                      now,
                      "exp",
                      now + properties.expiryHours() * 3600)));
      String data = h + "." + p;
      return data + "." + encoder.encodeToString(sign(data));
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }

  public Optional<Long> verify(String token) {
    try {
      String[] parts = token.split("\\.");
      if (parts.length != 3
          || !MessageDigest.isEqual(
              sign(parts[0] + "." + parts[1]), Base64.getUrlDecoder().decode(parts[2])))
        return Optional.empty();
      var header = json.readTree(Base64.getUrlDecoder().decode(parts[0]));
      var payload = json.readTree(Base64.getUrlDecoder().decode(parts[1]));
      if (!"HS256".equals(header.path("alg").asText())
          || payload.path("exp").asLong() <= Instant.now().getEpochSecond())
        return Optional.empty();
      return Optional.of(Long.parseLong(payload.path("sub").asText()));
    } catch (Exception e) {
      return Optional.empty();
    }
  }
}
