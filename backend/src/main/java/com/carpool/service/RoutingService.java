package com.carpool.service;

import com.carpool.dto.Api.Point;
import com.carpool.util.GeoUtil;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Expands driver waypoints into a driving-route polyline using OSRM, with caching, simplification,
 * and automatic fallback to straight-line waypoints if OSRM is unavailable or rate-limited.
 */
@Service
public class RoutingService {
  private static final Logger log = LoggerFactory.getLogger(RoutingService.class);
  private static final int MAX_CACHE_ENTRIES = 100;
  private static final double SIMPLIFY_EPSILON_M = 400.0;
  private static final int MAX_ROUTE_POINTS = 400;

  private final boolean enabled;
  private final String osrmBaseUrl;
  private final HttpClient http;
  private final ObjectMapper mapper;
  private final Map<String, List<Point>> cache =
      Collections.synchronizedMap(
          new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, List<Point>> eldest) {
              return size() > MAX_CACHE_ENTRIES;
            }
          });

  @Autowired
  public RoutingService(
      @Value("${routing.osrm.enabled:true}") boolean enabled,
      @Value("${routing.osrm.url:https://router.project-osrm.org/route/v1/driving}")
          String osrmBaseUrl,
      ObjectMapper mapper) {
    this(
        enabled,
        osrmBaseUrl,
        HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build(),
        mapper);
  }

  RoutingService(boolean enabled, String osrmBaseUrl, HttpClient http, ObjectMapper mapper) {
    this.enabled = enabled;
    this.osrmBaseUrl =
        osrmBaseUrl.endsWith("/")
            ? osrmBaseUrl.substring(0, osrmBaseUrl.length() - 1)
            : osrmBaseUrl;
    this.http = http;
    this.mapper = mapper;
  }

  /**
   * Returns a driving-route polyline for the given waypoints, or the original waypoints if routing
   * is disabled or fails.
   */
  public List<Point> route(List<Point> waypoints) {
    if (!enabled || waypoints == null || waypoints.size() < 2) {
      return waypoints;
    }

    String coordPath =
        waypoints.stream()
            .map(p -> String.format(Locale.US, "%.5f,%.5f", p.lng(), p.lat()))
            .collect(Collectors.joining(";"));

    List<Point> cached = cache.get(coordPath);
    if (cached != null) {
      return cached;
    }

    try {
      String url = osrmBaseUrl + "/" + coordPath + "?overview=full&geometries=geojson";
      HttpRequest req =
          HttpRequest.newBuilder(URI.create(url))
              .timeout(Duration.ofSeconds(4))
              .header("User-Agent", "DelamainCarpool/1.0")
              .GET()
              .build();
      HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
      if (res.statusCode() != 200) {
        log.warn("OSRM returned status {}; falling back to straight-line waypoints", res.statusCode());
        return waypoints;
      }

      List<Point> parsed = parseOsrmResponse(res.body());
      if (parsed.size() < 2) {
        log.warn("OSRM returned fewer than 2 points; falling back to straight-line waypoints");
        return waypoints;
      }

      List<Point> simplified = downsample(parsed, SIMPLIFY_EPSILON_M, MAX_ROUTE_POINTS);
      cache.put(coordPath, simplified);
      return simplified;
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      log.warn("OSRM request interrupted; falling back to straight-line waypoints");
      return waypoints;
    } catch (Exception e) {
      log.warn("OSRM routing failed ({}); falling back to straight-line waypoints", e.getMessage());
      return waypoints;
    }
  }

  private List<Point> parseOsrmResponse(String body) throws Exception {
    JsonNode root = mapper.readTree(body);
    if (!"Ok".equals(root.path("code").asText())) {
      return List.of();
    }
    JsonNode routes = root.path("routes");
    if (!routes.isArray() || routes.isEmpty()) {
      return List.of();
    }
    JsonNode coords = routes.get(0).path("geometry").path("coordinates");
    if (!coords.isArray() || coords.size() < 2) {
      return List.of();
    }
    List<Point> pts = new ArrayList<>(coords.size());
    for (JsonNode c : coords) {
      if (c.isArray() && c.size() >= 2) {
        double lng = c.get(0).asDouble();
        double lat = c.get(1).asDouble();
        pts.add(new Point(lat, lng, null));
      }
    }
    return pts;
  }

  static List<Point> downsample(List<Point> points, double epsilonM, int maxPoints) {
    if (points.size() <= 2) return points;
    List<Point> simplified = douglasPeucker(points, 0, points.size() - 1, epsilonM);
    if (simplified.size() <= maxPoints) {
      return simplified;
    }
    // Cap point count while preserving start and end
    List<Point> capped = new ArrayList<>(maxPoints);
    double step = (double) (simplified.size() - 1) / (maxPoints - 1);
    for (int i = 0; i < maxPoints - 1; i++) {
      capped.add(simplified.get((int) Math.round(i * step)));
    }
    capped.add(simplified.get(simplified.size() - 1));
    return capped;
  }

  private static List<Point> douglasPeucker(
      List<Point> pts, int start, int end, double epsilonM) {
    if (end <= start + 1) {
      return List.of(pts.get(start), pts.get(end));
    }
    double maxDist = -1;
    int maxIdx = start;
    Point a = pts.get(start);
    Point b = pts.get(end);
    for (int i = start + 1; i < end; i++) {
      double d = perpendicularDistanceM(pts.get(i), a, b);
      if (d > maxDist) {
        maxDist = d;
        maxIdx = i;
      }
    }
    if (maxDist > epsilonM) {
      List<Point> left = douglasPeucker(pts, start, maxIdx, epsilonM);
      List<Point> right = douglasPeucker(pts, maxIdx, end, epsilonM);
      List<Point> merged = new ArrayList<>(left.size() + right.size() - 1);
      merged.addAll(left.subList(0, left.size() - 1));
      merged.addAll(right);
      return merged;
    }
    return List.of(a, b);
  }

  private static double perpendicularDistanceM(Point p, Point a, Point b) {
    double cos = Math.cos(Math.toRadians(p.lat()));
    double r = 6371000.0;
    double px = r * Math.toRadians(p.lng()) * cos;
    double py = r * Math.toRadians(p.lat());
    double ax = r * Math.toRadians(a.lng()) * cos;
    double ay = r * Math.toRadians(a.lat());
    double dx = r * Math.toRadians(b.lng() - a.lng()) * cos;
    double dy = r * Math.toRadians(b.lat() - a.lat());
    double len = dx * dx + dy * dy;
    if (len == 0) return GeoUtil.haversine(p.lat(), p.lng(), a.lat(), a.lng());
    double t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
}
