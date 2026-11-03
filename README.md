# RideAlong

A carpool app for the journeys between. Drivers publish a route; riders find seats along a portion of that route. Built with Java 17, Spring Boot 3, explicit JDBC DAOs, MySQL 8, and React Native + Expo + TypeScript.

The specification is in [`docs/PROJECT.md`](docs/PROJECT.md), [`docs/BACKEND.md`](docs/BACKEND.md), and [`docs/MOBILE.md`](docs/MOBILE.md). Design and implementation choices are recorded in [`docs/DECISIONS.md`](docs/DECISIONS.md).

## Run locally

Requirements: Java 17, Node 22.13+ (Node 24 LTS recommended), Docker Compose or a local MySQL 8 instance. Maven is optional on macOS/Linux: `backend/mvnw` bootstraps a pinned, checksum-verified Maven when it is missing.

```sh
# Terminal 1: start MySQL 8 with a persistent local volume
docker compose up -d --wait

# Terminal 2: start the API on port 8080
cd backend
./mvnw spring-boot:run

# Terminal 3: start Expo
cd mobile
npm ci
npx expo start
```

For an existing MySQL installation, create an empty database named `carpool` and set `DB_URL`, `DB_USER`, and `DB_PASS` before starting the API. The schema initializes idempotently. The seed runs only when there are no users.

For Expo Go on your phone, copy `mobile/.env.example` to `mobile/.env` and replace the example IP with your laptop's Wi-Fi LAN IP. Your phone and laptop must be on the same network, and port 8080 must be reachable. Scan the Expo QR code in Expo Go. Restart Expo after changing environment variables.

For the browser fallback:

```sh
cd mobile
# Defaults to http://localhost:8080/api when no .env is present
npm run web
```

Native uses `react-native-maps`. The web fallback renders OpenStreetMap tiles and the same route geometry without a map library. It supports zoom, route markers, and map taps. External map tiles, fonts, location search, and foreground geolocation require internet/permissions; the preset cities work without geocoding. If Android Expo Go reports that maps is unavailable, use the web fallback.

## Demo accounts

All three seeded accounts use the password `password123`.

| Account | Email | Initial role |
| --- | --- | --- |
| Arjun Malhotra | `arjun@ridealong.test` | Driver: Patiala → Delhi |
| Meera Sharma | `meera@ridealong.test` | Rider |
| Kabir Singh | `kabir@ridealong.test` | Driver: Rajpura → Chandigarh; one accepted booking on Arjun's trip |

Both trips depart **tomorrow relative to the first database startup**, at 08:30 and 10:15 in the backend's local timezone. Seed dates do not advance on subsequent restarts. For a demo on a later day, publish a new ride using the Offer tab. Demo accounts are development data only.

### Three-minute walkthrough

1. Use **Try the demo account** to sign in as Meera.
2. Choose **Rajpura → Panipat** under familiar routes. Keep tomorrow and one seat, then select **Find my ride**.
3. Open Arjun's Patiala → Delhi ride. The fare is approximately ₹417.35 per seat for this segment, rather than the ₹780 full-route fare.
4. Select **Request a seat**. My bookings shows **Pending**.
5. Sign out from Profile. Sign in as `arjun@ridealong.test`.
6. Open My trips → **View 1 pending request**, then **Accept request**.
7. Sign back in as Meera and open My bookings: the request is **Accepted**. Cancel it to release the seat.
8. To demonstrate publishing, open Offer, choose an origin and destination, add up to three stops, and set a future departure, seats, and full-route fare. Select **Publish my ride**.

## Verify

```sh
cd backend
./mvnw test
# 10 tests covering projection/matching and segment capacity

cd ../mobile
npm run lint
npm run typecheck
npm run build:web
npx expo-doctor

cd ..
# API must be running against a LOCAL, disposable seeded DB.
# Creates a test trip and booking history; cancels that trip at completion.
python3 scripts/smoke.py
```

The smoke script checks auth, JSON errors, CORS, trip creation, direction-sensitive matching, fares, ownership, duplicate requests, concurrent last-seat acceptance, cancellation/release, and trip cancellation cascading. It uses only Python's standard library. A successful concurrency check returns exactly one 200 and one 409.

## Architecture and rules

- Controllers call services; services call DAO interfaces. Only DAO implementations contain SQL. Queries bind input through `?` placeholders, and inserts visibly use `PreparedStatement` plus generated keys.
- `GeoUtil` projects points onto an ordered polyline. A match requires both offsets ≤ 3 km and at least 500 m of forward travel along the route. Stored distances use haversine, projections use the specified local equirectangular approximation.
- Search excludes your own trips and past departures and sorts by total pickup/dropoff offset, then departure time.
- Only accepted bookings consume seats. Capacity is the peak occupancy over the requested half-open route segment, so disjoint segments can reuse the same seat.
- Booking creation and acceptance lock the trip row using `SELECT … FOR UPDATE`. Booking transactions explicitly use `READ_COMMITTED`: MySQL's default repeatable-read snapshot can otherwise predate a waited-for trip lock. The real concurrent smoke test verifies this behavior.
- The stored booking fare is **per seat**. The UI shows `fare × requested seats` as the total. No money is collected. Fare = full-route price × segment length / route length, rounded to two decimals.
- Trip times are local ISO timestamps without a timezone, as specified. Keep API and database timezones aligned; this version assumes a single operating region.
- JWT uses HS256, a fixed algorithm check, expiry, constant-time signature comparison, and a user-id subject. Passwords use BCrypt. Native tokens use SecureStore; browser tokens remain in memory and are cleared on refresh. A 401 clears the session.
- The client uses five tabs with nested Find and Trips stacks. Requests refresh on screen focus; mobile lists also support pull-to-refresh. There are no background subscriptions.
- Location search is debounced 500 ms, queued at ≤ 1 request/second, cached per session, cancellable, and limited to India. Native sends the specified Nominatim user-agent; the browser supplies its normal origin/referrer. City presets and map pins provide alternatives.

## Configuration and deployment boundary

The defaults intentionally support a **local course demo**. Before hosting for real users:

- Set a random `JWT_SECRET` of at least 32 bytes; keep it outside source control. The documented default is not a deployment secret.
- Set real database credentials and `SEED_DATA=false` for a fresh deployment. Restrict `CORS_ORIGINS` to the actual app origins (comma separated).
- Terminate HTTPS at your host/reverse proxy and point `EXPO_PUBLIC_API_URL` at that HTTPS API. Apply rate limiting at the host; do not expose the MySQL port publicly.
- Add backups and a managed schema migration process before evolving an existing database. The current idempotent schema bootstrap creates tables but does not migrate them.
- Confirm Nominatim and OSM tile usage requirements before expanding beyond the small course demo. This implementation uses their public services, with no billing account.

No payments, chat, notifications, reviews, identity checks, admin panel, tracking, or recurring trips are included. Native device execution still needs a physical Expo Go check; browser validation is not a native-device test. Check with the professor that React Native satisfies the JavaFX substitution.

The dependency audit reports 25 moderate advisories in Expo and lint tooling's dependency chains, and no high or critical advisories. The suggested automatic fix downgrades Expo across major versions; it is intentionally not applied. Recheck upstream fixes before deployment.

## Verification performed during implementation

Java 17 compilation, executable JAR packaging, and 10 JUnit tests passed. Lint passed with zero warnings. TypeScript checking and production web, iOS, and Android bundle exports passed. Expo Doctor passed all 20 checks. The API smoke script passed against an isolated MySQL 8.4 instance, including competing last-seat requests. Browser checks covered rider search → request → driver acceptance, plus the 390 px layout. No physical iOS/Android device has been tested.
