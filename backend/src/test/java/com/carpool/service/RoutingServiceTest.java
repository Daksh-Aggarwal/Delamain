package com.carpool.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.carpool.dto.Api.Point;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import org.junit.jupiter.api.Test;

class RoutingServiceTest {
  private final ObjectMapper mapper = new ObjectMapper();

  @Test
  void returnsOriginalWaypointsWhenDisabled() {
    HttpClient http = mock(HttpClient.class);
    var service = new RoutingService(false, "https://router.project-osrm.org/route/v1/driving", http, mapper);
    var waypoints = List.of(new Point(30.3398, 76.3869, "Patiala"), new Point(28.6139, 77.2090, "Delhi"));

    assertEquals(waypoints, service.route(waypoints));
    verifyNoInteractions(http);
  }

  @Test
  @SuppressWarnings("unchecked")
  void expandsRouteFromOsrmAndCachesResult() throws Exception {
    HttpClient http = mock(HttpClient.class);
    HttpResponse<String> response = mock(HttpResponse.class);
    when(response.statusCode()).thenReturn(200);
    when(response.body())
        .thenReturn(
            """
            {
              "code": "Ok",
              "routes": [{
                "geometry": {
                  "type": "LineString",
                  "coordinates": [
                    [76.3869, 30.3398],
                    [76.7767, 30.3782],
                    [76.9905, 29.6857],
                    [77.2090, 28.6139]
                  ]
                }
              }]
            }
            """);
    when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class))).thenReturn(response);

    var service = new RoutingService(true, "https://router.project-osrm.org/route/v1/driving", http, mapper);
    var waypoints = List.of(new Point(30.3398, 76.3869, "Patiala"), new Point(28.6139, 77.2090, "Delhi"));

    List<Point> first = service.route(waypoints);
    List<Point> second = service.route(waypoints);

    assertEquals(4, first.size());
    assertEquals(29.6857, first.get(2).lat(), 1e-4);
    assertEquals(76.9905, first.get(2).lng(), 1e-4);
    assertEquals(first, second);
    verify(http, times(1)).send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class));
  }

  @Test
  @SuppressWarnings("unchecked")
  void fallsBackToWaypointsOnRateLimitOrNetworkError() throws Exception {
    HttpClient http = mock(HttpClient.class);
    HttpResponse<String> rateLimited = mock(HttpResponse.class);
    when(rateLimited.statusCode()).thenReturn(429);
    when(http.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
        .thenReturn(rateLimited)
        .thenThrow(new IOException("timeout"));

    var service = new RoutingService(true, "https://router.project-osrm.org/route/v1/driving", http, mapper);
    var a = List.of(new Point(30.3398, 76.3869, "Patiala"), new Point(28.6139, 77.2090, "Delhi"));
    var b = List.of(new Point(30.7333, 76.7794, "Chandigarh"), new Point(28.6139, 77.2090, "Delhi"));

    assertEquals(a, service.route(a));
    assertEquals(b, service.route(b));
  }

  @Test
  void downsampleRespectsMaxPointsAndPreservesEndpoints() {
    List<Point> dense = new java.util.ArrayList<>();
    for (int i = 0; i <= 50; i++) {
      // Zig-zag enough to exceed epsilon so Douglas-Peucker keeps all points, then cap kicks in
      double lat = 28.0 + i * 0.05;
      double lng = 77.0 + (i % 2 == 0 ? 0.0 : 0.05);
      dense.add(new Point(lat, lng, null));
    }

    List<Point> capped = RoutingService.downsample(dense, 100.0, 20);
    assertEquals(20, capped.size());
    assertEquals(dense.get(0), capped.get(0));
    assertEquals(dense.get(dense.size() - 1), capped.get(capped.size() - 1));
  }
}
