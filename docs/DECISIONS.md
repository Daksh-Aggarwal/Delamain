# DECISIONS.md
Agents: append one line per non-obvious choice you make (date, decision, reason).

- Spring JdbcTemplate + DAO classes instead of JPA: matches syllabus Unit 4 and keeps SQL explicit.
- Matching via polyline projection with fixed tolerance (3 km) and min segment (500 m); no routing engine.
- Only ACCEPTED bookings consume seats.
- Fare pro-rated by route distance share.

- 2026-11-03: The implementation lives in backend/ and mobile/ beside the supplied docs; the user's whole-project request combines the milestones in this build.
- 2026-11-03: MySQL remains the database implementation; Compose supplies MySQL 8.0 and verification used an isolated MySQL 8.4 server because Docker was unavailable locally.
- 2026-11-03: The UI uses ivory, forest green, and lime with a desktop navigation rail and mobile bottom tabs; native keeps the system font while web uses Manrope, with no animation libraries.
- 2026-11-03: Fare is stored and returned per seat; booking totals multiply the fare by the requested seats, preserving the specified matching formula.
- 2026-11-03: Booking transactions use READ_COMMITTED plus the trip-row lock; a real concurrent test exposed stale capacity snapshots under MySQL's default REPEATABLE_READ when the initial booking lookup preceded the lock.
- 2026-11-03: JWT signing uses JDK HmacSHA256 and Jackson without an extra JWT library; the algorithm is fixed and signatures use constant-time comparison.
- 2026-11-03: Native JWTs persist in SecureStore; browser JWTs are memory-only, requiring sign-in again after refresh.
- 2026-11-03: Web maps use direct OSM tiles plus an SVG route overlay, zoom and pin placement rather than a coordinate placeholder; native uses react-native-maps.
- 2026-11-03: Nominatim requests are cached and queued within the client session to keep at most one request per second across fields; eight city presets support the demo without geocoding.
- 2026-11-03: Seed departures are tomorrow relative to initial database creation and do not advance on restarts, avoiding changes to existing bookings.
- 2026-11-03: A checksum-verified Maven bootstrap supports machines without Maven; the real API smoke test uses only Python's standard library.
- 2026-11-03: The workspace had no Git repository; Expo generated a nested one. Its bootstrap history was preserved in /tmp and replaced with a unified repository containing verified backend and mobile commits.
- 2026-11-03: Plain React Navigation follows the user-supplied MOBILE.md over the generic Expo Router recommendation in the generated mobile/AGENTS.md.
- 2026-11-03: Standard Expo ESLint tooling is development-only; the lint script invokes ESLint directly because the Expo CLI mis-detected the installed ESLint version.

- 2026-11-03: Rebranded the app to Blah Blah and removed decorative slogans, repeated promotional panels, and map overlays. Existing demo email addresses and native credential-storage keys remain compatible.
- 2026-11-25: Added Trip Lifecycle (OPEN -> EN_ROUTE -> COMPLETED); completing a trip marks accepted bookings COMPLETED and unlocks reviews.
- 2026-11-25: Added Peer Reviews and Ratings system with JDBC DAO storing 1-5 ratings and comments; prevents self-reviews and duplicates.
- 2026-11-25: Added Women-only ("Ladies Only") rides; enforced at trip creation (female drivers only), search filtering, and booking authorization.
- 2026-11-25: Added vehicle details (model, plate, luggage capacity) and amenity tags (AC, music, no smoking, pets) to trips and offer ride flow.
- 2026-11-25: Added Carbon Footprint (Eco Savings) calculation based on segment kilometers * seats * 0.12 kg CO2/km across driver and rider histories.
- 2026-11-25: Added Live Trip Sharing endpoint (/api/trips/{id}/share) and client share integration for passengers and drivers.
