# BACKEND.md — Spring Boot API

## 1. Package layout (`com.carpool`)
```
CarpoolApplication.java
config/        SecurityConfig, JwtProperties
security/      JwtService, JwtAuthFilter
controller/    AuthController, TripController, BookingController
service/       AuthService, TripService, MatchingService, BookingService
dao/           UserDao, TripDao, TripPointDao, BookingDao   (interfaces + *JdbcDao impls using JdbcTemplate)
model/         User, Trip, TripPoint, Booking, enums TripStatus, BookingStatus
dto/           request/response records
util/          GeoUtil (haversine, projection)
exception/     NotFoundException, BadRequestException, ConflictException, ForbiddenException, GlobalExceptionHandler
```
Rules: controllers only call services; services call DAOs; DAOs are the only place with SQL. Use `PreparedStatement`-style parameter binding (`?`) everywhere, never string concatenation. DAO finders return `Optional<T>`.

## 2. Config (`application.properties`)
```
server.port=8080
spring.datasource.url=jdbc:mysql://localhost:3306/carpool
spring.datasource.username=${DB_USER:root}
spring.datasource.password=${DB_PASS:root}
spring.sql.init.mode=always            # runs schema.sql (+ data.sql for seed)
jwt.secret=${JWT_SECRET:change-me-to-a-32+-char-secret-string}
jwt.expiry-hours=72
match.tolerance-meters=3000            # max distance of pickup/dropoff from route
match.min-segment-meters=500           # min gap between pickup and dropoff along route
```
Enable CORS for `*` in dev (needed only for Expo web).

## 3. Schema (`schema.sql`, MySQL 8)
```sql
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20),
  password_hash VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS trips (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  driver_id BIGINT NOT NULL,
  origin_label VARCHAR(200) NOT NULL,
  dest_label VARCHAR(200) NOT NULL,
  departure_time DATETIME NOT NULL,
  seats_total INT NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  route_length_m DOUBLE NOT NULL,
  status ENUM('OPEN','CANCELLED','COMPLETED') NOT NULL DEFAULT 'OPEN',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (driver_id) REFERENCES users(id)
);

-- ordered polyline: seq 0 = origin A, last = destination B, middle = waypoints
CREATE TABLE IF NOT EXISTS trip_points (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  trip_id BIGINT NOT NULL,
  seq INT NOT NULL,
  lat DOUBLE NOT NULL,
  lng DOUBLE NOT NULL,
  cum_dist_m DOUBLE NOT NULL,         -- cumulative distance from A along the polyline
  UNIQUE (trip_id, seq),
  FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bookings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  trip_id BIGINT NOT NULL,
  rider_id BIGINT NOT NULL,
  pickup_label VARCHAR(200), pickup_lat DOUBLE NOT NULL, pickup_lng DOUBLE NOT NULL,
  dropoff_label VARCHAR(200), dropoff_lat DOUBLE NOT NULL, dropoff_lng DOUBLE NOT NULL,
  pickup_progress_m DOUBLE NOT NULL,   -- position along route, computed server-side
  dropoff_progress_m DOUBLE NOT NULL,
  seats INT NOT NULL DEFAULT 1,
  fare DECIMAL(10,2) NOT NULL,
  status ENUM('PENDING','ACCEPTED','REJECTED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (trip_id) REFERENCES trips(id),
  FOREIGN KEY (rider_id) REFERENCES users(id)
);
CREATE INDEX idx_trips_departure ON trips(departure_time, status);
CREATE INDEX idx_bookings_trip ON bookings(trip_id, status);
```
(`CREATE INDEX` is not idempotent in MySQL; wrap in a guarded init or put indexes inline in the table definitions.)

## 4. API
All under `/api`. Everything except `/auth/*` requires `Authorization: Bearer <jwt>`.
Error format: `{ "error": "NOT_FOUND", "message": "Trip 12 not found" }` with proper HTTP status (400/401/403/404/409).

### Auth
| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/auth/register` | `{name,email,phone?,password}` | `{token,user}` |
| POST | `/auth/login` | `{email,password}` | `{token,user}` |
| GET | `/me` | – | `user` |

### Trips
| Method | Path | Notes |
|---|---|---|
| POST | `/trips` | Body: `{originLabel,destLabel,departureTime(ISO),seats,totalPrice,points:[{lat,lng},...]}`. `points` ≥ 2, first = A, last = B, middle = waypoints. Server computes `cum_dist_m` and `route_length_m`. |
| GET | `/trips/mine` | Driver's trips, newest first |
| GET | `/trips/{id}` | Trip + points + remaining seats |
| POST | `/trips/{id}/cancel` | Driver only; cancels trip and all PENDING/ACCEPTED bookings |
| POST | `/trips/search` | Body: `{pickup:{lat,lng},dropoff:{lat,lng},date(yyyy-MM-dd),seats}` → list of `TripMatch` |

`TripMatch`: `{trip, driverName, pickupProgressM, dropoffProgressM, pickupOffsetM, dropoffOffsetM, fare, seatsLeft}`

### Bookings
| Method | Path | Notes |
|---|---|---|
| POST | `/trips/{id}/bookings` | Body: `{pickup:{lat,lng,label},dropoff:{lat,lng,label},seats}`. Re-runs match + seat check inside a transaction. 409 if not matching or no seats. |
| GET | `/bookings/mine` | Rider's bookings with trip summary |
| GET | `/trips/{id}/bookings` | Driver only; all bookings for trip |
| POST | `/bookings/{id}/accept` | Driver only; re-checks capacity in a transaction |
| POST | `/bookings/{id}/reject` | Driver only |
| POST | `/bookings/{id}/cancel` | Rider only (PENDING or ACCEPTED) |

Rules: driver cannot book own trip; trip must be OPEN and in the future; cannot book same trip twice while a PENDING/ACCEPTED booking exists.

## 5. Matching (the core logic) — `GeoUtil` + `MatchingService`

### 5.1 Idea
Treat the driver's route as a polyline `P0..Pn` (A, waypoints, B) with cumulative distances `d[i]` (meters). For any lat/lng, **project it onto the polyline** to get:
- `offset` = distance from the point to the nearest spot on the route
- `progress` = distance along the route (meters from A) of that nearest spot

A rider's `pickup`/`dropoff` fit the trip if:
```
pickup.offset  <= match.tolerance-meters
dropoff.offset <= match.tolerance-meters
dropoff.progress - pickup.progress >= match.min-segment-meters
```
The last condition enforces direction (rider travels the same way as the driver) and a meaningful segment. A straight A→B trip is simply a polyline with 2 points.

### 5.2 Projection algorithm
Use an equirectangular local approximation (accurate enough for < few hundred km):
```
R = 6371000
toXY(lat,lng, refLat) : x = R * rad(lng) * cos(rad(refLat)); y = R * rad(lat)
project(point, polyline):
  best = null
  for i in 0..n-1:
    A = toXY(Pi), B = toXY(Pi+1), P = toXY(point)    // refLat = point.lat
    t = clamp(dot(P-A, B-A) / |B-A|^2, 0, 1)         // guard |B-A| == 0
    Q = A + t*(B-A)
    offset = |P-Q|
    progress = d[i] + t * (d[i+1]-d[i])
    if best == null or offset < best.offset: best = (offset, progress)
  return best
```
`d[i]` is computed at trip creation with haversine between consecutive points.

### 5.3 Search flow (`MatchingService.search`)
1. Load OPEN trips with `departure_time` on `date` (and in the future), excluding the caller's own trips.
2. For each trip load points, run `project` for pickup and dropoff, apply §5.1.
3. Compute `seatsLeft` (§5.5) over the rider's segment; require `seatsLeft >= seats`.
4. Fare = `totalPrice * (dropoff.progress - pickup.progress) / route_length_m`, rounded to 2 decimals.
5. Sort by smallest `pickupOffsetM + dropoffOffsetM`, then by departure time.
(Loop is fine; no spatial index needed for a course project. Optional prefilter: bounding box of trip points expanded by tolerance.)

### 5.4 Unit tests (JUnit 5, `GeoUtilTest`)
- Straight A→B: point exactly on route at 25% / 75% → progress ≈ 0.25L / 0.75L, offset ≈ 0.
- Point 1 km off route → matches; 10 km off → rejected.
- Reversed direction (pickup after dropoff) → rejected.
- Pickup == dropoff region (< min segment) → rejected.
- Multi-waypoint L-shaped route: point near the corner gets the correct progress (not the shortcut).
- Seat capacity (§5.5): trip 3 seats, two accepted riders overlapping → third can't join the overlapping segment, but can join a disjoint segment.

### 5.5 Seat capacity
Only `ACCEPTED` bookings occupy seats. For a candidate segment `[p, d)` and requested `k` seats:
```
checkpoints = {p} ∪ { b.pickup_progress_m : b accepted, p < b.pickup < d }
for x in checkpoints:
    occupied(x) = sum(b.seats for accepted b where b.pickup <= x < b.dropoff)
    if occupied(x) + k > trip.seats_total: not available
seatsLeft = trip.seats_total - max(occupied(x))
```
Run inside a transaction with `SELECT ... FOR UPDATE` on the trip row when creating a booking and when accepting, to prevent overbooking.

## 6. Security
- `BCryptPasswordEncoder`; JWT subject = user id; filter sets the `Authentication`.
- Stateless sessions; disable CSRF (API only).
- Ownership checks live in services (driver-only / rider-only actions), throw `ForbiddenException`.

## 7. Logging & errors
- `log.info` on register/login/trip created/booking state changes; `log.warn` on rejected matches/conflicts; no passwords/tokens in logs.
- `GlobalExceptionHandler` (`@RestControllerAdvice`) maps custom exceptions and validation errors (`@Valid`) to the error format.

## 8. Seed data (`data.sql` or a `CommandLineRunner` guarded by "if no users")
3 users (password `password123`), 2 trips (e.g. Patiala→Delhi with 1 waypoint at Ambala/Karnal-ish coordinates, and a short local one), 1 accepted booking. Use real coordinates so the demo search works.
