# Delamain

A full-stack carpooling application where drivers publish multi-stop routes and riders book seats along any matching portion of that route. Built with **Java 17**, **Spring Boot 3**, **explicit JDBC DAOs**, **MySQL 8**, and **React Native + Expo + TypeScript**.

---

## Features

- **Multi-Stop Route Publishing** — Drivers set an origin, up to 3 intermediate stops, destination, departure time, available seats, full-route fare, vehicle details, and ride preferences (luggage capacity, no smoking, pets allowed, women-only rides).
- **Polyline Segment Matching & Pro-Rated Fares** — Riders search any sub-segment; `GeoUtil` projects pickup/dropoff points onto the driver's route polyline (≤ 3 km offset, ≥ 500 m forward travel) and calculates a distance-pro-rated fare per seat.
- **Disjoint Segment Seat Reuse** — Capacity is checked as peak occupancy over the requested half-open route segment, so different riders can reuse the same seat on non-overlapping legs.
- **Concurrency-Safe Bookings** — Booking creation and acceptance lock the trip row (`SELECT … FOR UPDATE`) under `READ_COMMITTED` isolation to prevent last-seat race conditions.
- **Trust, Safety & Impact** — Includes driver ID verification, emergency contacts with live **Emergency SOS** alerts, trip completion with **two-way ratings & reviews**, and **CO₂ saved** tracking.

---

## Architecture

```mermaid
flowchart LR
  subgraph Client["Mobile & Web (Expo / React Native)"]
    UI["5-Tab App\n(Find, Offer, Trips, Bookings, Profile)"]
    Map["RouteMap\n(react-native-maps / OSM Web)"]
  end

  subgraph API["Backend (Spring Boot 3 · Java 17)"]
    Ctrl["Controllers\n(REST + JWT Filter)"]
    Svc["Services\n(GeoUtil, Booking Tx)"]
    DAO["JDBC DAOs\n(PreparedStatement)"]
  end

  DB[("MySQL 8\ncarpool")]
  OSM["Nominatim & OSM\n(Geocoding / Tiles)"]

  UI <-->|"HTTPS / JSON + JWT"| Ctrl
  Ctrl --> Svc --> DAO --> DB
  UI -->|"Debounced Search"| OSM
  Map -->|"Map Tiles"| OSM
```

### Booking & Route Flow

```mermaid
sequenceDiagram
  participant D as Driver (Phone A)
  participant API as Spring Boot API
  participant R as Rider (Phone B)

  D->>API: Publish multi-stop route (polyline + fare)
  R->>API: Search sub-segment (pickup → dropoff)
  API-->>R: Matching trips + pro-rated segment fare
  R->>API: Request seat (status: PENDING)
  D->>API: Accept request (row-locked capacity check)
  API-->>R: Booking confirmed (status: ACCEPTED)
  D->>API: Complete trip (Arrived)
  D->>R: Two-way ratings & reviews
```

---

## Quick Start

### Prerequisites
- **Java 17**
- **Node.js 22.13+** (Node 24 LTS recommended)
- **Docker** (recommended for MySQL 8) or a local MySQL 8 installation

### 1. Start the Backend & Database

**One-command start** (auto-starts MySQL via Docker or local `mysqld`, creates the `carpool` database, and starts Spring Boot on port `8080`):
```sh
./run.sh
# or: make backend
```

<details>
<summary>Manual startup (2 terminals)</summary>

```sh
# Terminal 1: MySQL 8
docker compose up -d --wait

# Terminal 2: Spring Boot API (port 8080)
cd backend
./mvnw spring-boot:run
```

</details>

### 2. Start the Mobile / Web App

```sh
cd mobile
npm ci
npm start        # Expo Go (QR code for iOS / Android)
# or: npm run web  # Browser fallback (defaults to http://localhost:8080/api)
```

### Running on Physical Devices (Expo Go)
1. Copy `mobile/.env.example` to `mobile/.env`:
   ```sh
   cp mobile/.env.example mobile/.env
   ```
2. Set `EXPO_PUBLIC_API_URL` to your laptop's Wi-Fi LAN IP:
   ```env
   EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:8080/api
   ```
3. Ensure your phone(s) and laptop are on the same Wi-Fi network and port `8080` is reachable, then scan the QR code in Expo Go. Restart Expo after editing `.env`.

---

## Demo Accounts

When the database starts empty, three demo accounts are seeded (password: `password123`):

| Name | Email | Seeded Role |
| --- | --- | --- |
| **Arjun Malhotra** | `arjun@ridealong.test` | Driver: Patiala → Delhi |
| **Meera Sharma** | `meera@ridealong.test` | Rider (*"Try the demo account"* quick login) |
| **Kabir Singh** | `kabir@ridealong.test` | Driver: Rajpura → Chandigarh; 1 accepted booking on Arjun's trip |

> **Note:** Seeded trips depart tomorrow relative to the *first* database startup. For demos on later days, publish a fresh ride from the **Offer** tab.

---

## Project Structure

```text
Delamain/
├── backend/                  # Spring Boot 3 + JDBC API (Java 17)
│   ├── src/main/java/com/carpool/
│   │   ├── controller/       # REST endpoints
│   │   ├── service/          # Business logic & transactions
│   │   ├── dao/              # Explicit JDBC DAOs
│   │   ├── model/ & dto/     # Domain models & API payloads
│   │   ├── security/         # HS256 JWT auth & filter
│   │   └── util/             # GeoUtil (haversine & polyline projection)
│   ├── pom.xml
│   └── mvnw
├── mobile/                   # React Native + Expo + TypeScript client
│   ├── src/
│   │   ├── screens/          # Find, Offer, Trips, Bookings, Profile, Auth
│   │   ├── components/       # RouteMap, LocationPicker, SosModal, ReviewModal
│   │   ├── navigation/       # 5-tab navigator + Find/Trips stacks
│   │   ├── api/              # Typed HTTP client & endpoints
│   │   └── auth/             # AuthContext (SecureStore / memory token)
│   └── package.json
├── scripts/
│   ├── run-backend.sh        # Automated DB + Spring Boot launcher
│   └── smoke.py              # End-to-end API & concurrency smoke test
├── docs/                     # PROJECT.md, BACKEND.md, MOBILE.md, DECISIONS.md
├── report/                   # Project report
├── compose.yaml              # MySQL 8 Docker Compose definition
├── Makefile                  # Convenience targets (backend, mobile, web, check, smoke)
└── run.sh                    # Wrapper for scripts/run-backend.sh
```

---

## Verification & Testing

```sh
# Run backend unit tests (GeoUtil projection & segment capacity) + mobile lint/typecheck/web build
make check

# Or run individually:
cd backend && ./mvnw test
cd mobile && npm run lint && npm run typecheck && npm run build:web && npx expo-doctor

# End-to-end API & last-seat concurrency smoke test (requires running backend + local seeded DB)
make smoke
```

---

## Further Documentation

- [`docs/PROJECT.md`](docs/PROJECT.md) — Project specification & milestones
- [`docs/BACKEND.md`](docs/BACKEND.md) — API endpoints, matching math & DB schema
- [`docs/MOBILE.md`](docs/MOBILE.md) — Client architecture & geocoding policy
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Architecture & implementation decisions
