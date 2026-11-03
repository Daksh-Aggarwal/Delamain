# PROJECT.md — Carpool (working name: "RideAlong")

> Read this first. Then read BACKEND.md and MOBILE.md. Agents: follow these docs literally; do not add features, libraries or layers not listed. If something is ambiguous, pick the simplest option and note it in `DECISIONS.md`.

## 1. What we're building
A BlaBlaCar-style carpool app.
- A **driver** posts a trip: origin A → destination B, optional waypoints, departure time, seats, total price.
- A **rider** searches with their own pickup and dropoff (e.g. A→C, C→B, C→D). A trip matches if both points lie **near the driver's route** and the pickup comes **before** the dropoff along the direction of travel.
- Rider requests seats → driver accepts/rejects → rider can cancel.
- Fare is pro-rated by the rider's share of the route length.

One user account can act as both driver and rider.

## 2. Stack (fixed)
| Layer | Choice | Why |
|---|---|---|
| Backend | Java 17, Spring Boot 3 (Web, Security, JDBC), **JdbcTemplate + DAO classes (no JPA)** | Keeps JDBC/DAO/PreparedStatement/transactions from the syllabus visible |
| DB | MySQL 8 (SQLite acceptable for dev) | Syllabus-preferred |
| Auth | JWT (HS256), BCrypt | Simple, stateless |
| Mobile | React Native + Expo (TypeScript), run via Expo Go | Team already knows RN; no app-store work |
| Maps | `react-native-maps`; geocoding via Nominatim (OpenStreetMap) | Free, no billing |
| Build | Maven | |
| Logging | SLF4J/Logback (java.util.logging-equivalent for syllabus) | |

**Mobile vs website verdict:** mobile is worth it *because* we use Expo. Scan a QR in Expo Go, no native builds. Only caveat: the phone must reach the backend (same Wi-Fi via laptop LAN IP, or a tunnel like ngrok, or a free deploy on Render/Railway). If Expo/maps gives trouble, fallback = Expo web build (`npx expo start --web`) from the same codebase.

## 3. Out of scope (do NOT build)
Payments, chat, push notifications, ratings/reviews, ID verification, admin panel, real-time tracking, social login, turn-by-turn routing, recurring trips, email verification.

## 4. Repo layout
```
carpool/
├── PROJECT.md  BACKEND.md  MOBILE.md  DECISIONS.md
├── backend/    # Spring Boot (Maven)
└── mobile/     # Expo app
```

## 5. Syllabus mapping (so the grader sees it)
| Syllabus unit | Where it shows up |
|---|---|
| U1 OOP, packages, Maven | package layout, interfaces for DAOs, abstract/base classes |
| U2 Exceptions, collections, generics, Optional, LocalDateTime | custom exceptions + global handler; `List/Map` in matching; `Optional` in DAO finders |
| U3 Logging, properties files | SLF4J logging in services; `application.properties` |
| U4 JDBC, DAO, transactions, PreparedStatement | `dao/` package; `@Transactional` booking creation/accept |
| U5 JavaFX | **Replaced by React Native.** Confirm with the professor that the mobile UI is acceptable instead of JavaFX; if required, add a tiny JavaFX admin viewer *last*. |

## 6. Build order (milestones)
1. **M1 Backend skeleton:** project, DB schema, auth (register/login/me). Test with curl/Postman.
2. **M2 Trips:** create trip with points, get my trips, cancel.
3. **M3 Matching:** `GeoUtil`, route projection, search endpoint + unit tests (BACKEND.md §5).
4. **M4 Bookings:** request/accept/reject/cancel with seat-capacity check.
5. **M5 Mobile:** auth screens → search → trip detail → request → driver inbox → offer ride.
6. **M6 Polish:** error toasts, empty states, seed data script, README with run steps, demo script.

Each milestone ends with a runnable state and a commit.

## 7. Definition of done
- `docker compose up` (or documented steps) starts MySQL; `mvn spring-boot:run` starts API; `npx expo start` runs the app.
- Seed script creates 3 users and 2 trips so the demo works immediately.
- Matching unit tests pass (cases in BACKEND.md §5.4).
- Happy path demo: driver posts Patiala→Delhi; rider searches Rajpura→Ambala-or-Panipat-ish point on route; request; driver accepts.

## 8. Agent working rules
- One milestone per task. Keep diffs small; no refactors outside the task.
- Backend responses are JSON, errors use the format in BACKEND.md §4.
- No secrets in git. Use `application-local.properties` (gitignored) and `.env` for mobile.
- Write short unit tests only for `GeoUtil`/matching and seat capacity.
