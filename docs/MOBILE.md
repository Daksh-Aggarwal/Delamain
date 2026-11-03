# MOBILE.md — Expo (React Native + TypeScript)

## 1. Setup
```
npx create-expo-app mobile -t expo-template-blank-typescript
cd mobile
npx expo install react-native-maps expo-secure-store expo-location @react-native-community/datetimepicker
npm i axios @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context
```
Config: `mobile/.env` → `EXPO_PUBLIC_API_URL=http://<laptop-LAN-IP>:8080/api` (not `localhost`; the phone can't see it). Use ngrok or a deployed URL if on different networks.

Run: `npx expo start`, scan with Expo Go. Plain React Navigation (no expo-router) to keep it simple.

## 2. Structure
```
mobile/src/
  api/client.ts        # axios instance, attaches JWT, 401 → logout
  api/endpoints.ts     # typed functions mirroring BACKEND.md §4
  auth/AuthContext.tsx # token in SecureStore, user, login/register/logout
  navigation/          # RootNavigator (Auth stack vs Main tabs)
  screens/
    LoginScreen, RegisterScreen
    FindRideScreen, SearchResultsScreen, TripDetailScreen
    OfferRideScreen
    MyTripsScreen (driver), TripRequestsScreen (driver inbox)
    MyBookingsScreen (rider)
    ProfileScreen
  components/
    LocationPicker.tsx # search box (Nominatim) + map tap to set a point
    RouteMap.tsx       # MapView with route Polyline + pickup/dropoff markers
    TripCard.tsx, BookingCard.tsx, StatusBadge.tsx
  types.ts             # TS types matching backend DTOs
```

## 3. Navigation
- **Not logged in:** Login ↔ Register.
- **Logged in:** bottom tabs
  1. **Find** (FindRide → Results → TripDetail)
  2. **Offer** (OfferRide)
  3. **My Trips** (driver: list → TripRequests)
  4. **My Bookings** (rider)
  5. **Profile** (name, logout)

## 4. Screens (behavior)
**FindRide:** two `LocationPicker`s (pickup, dropoff), date picker, seats stepper (default 1), "Search" → `POST /trips/search`.
**SearchResults:** list of `TripCard`s: driver name, origin→destination, departure time, **your** fare, seats left, "pickup X km from route". Empty state: "No rides along that route yet".
**TripDetail:** `RouteMap` showing the driver's polyline, rider's pickup/dropoff markers, price breakdown, "Request seat" → `POST /trips/{id}/bookings`; then go to My Bookings.
**OfferRide:** LocationPickers for origin and destination, optional "Add stop" (waypoints, max 3, ordered), datetime picker, seats (1–6), total price. Preview on map (straight segments through points). Submit → `POST /trips`.
**MyTrips:** driver's trips with pending-request count badge → TripRequests: each booking shows rider name, pickup→dropoff, seats, fare, Accept/Reject buttons; cancel-trip button.
**MyBookings:** rider's bookings grouped by status, Cancel button for PENDING/ACCEPTED. Pull-to-refresh (no websockets; no push notifications).

## 5. Location handling
- Geocoding: `https://nominatim.openstreetmap.org/search?q=<text>&format=json&limit=5&countrycodes=in` with header `User-Agent: RideAlongStudentProject`. Debounce input 500 ms; max 1 request/sec (Nominatim policy).
- Also allow long-press/tap on map to drop a pin; reverse geocode optional (just store "Dropped pin" label if it fails).
- "Use my location" button via `expo-location` (foreground permission only).
- Location object everywhere: `{ lat: number, lng: number, label: string }`.
- Android maps: Expo Go works with `react-native-maps` without extra keys for dev. Don't configure Google keys unless a standalone build is needed.

## 6. UX rules (keep it clean, not fancy)
- One theme file (colors, spacing); system font; no animation libraries.
- Every request: loading spinner + error `Alert`/toast showing backend `message`.
- Status badges: PENDING (amber), ACCEPTED (green), REJECTED/CANCELLED (grey/red).
- Dates formatted with `toLocaleString`; send ISO strings to the backend (local time, `yyyy-MM-ddTHH:mm:ss`).
- Basic form validation before calling the API (required fields, seats ≥ 1, price > 0, departure in the future).

## 7. Fallback
If maps/Expo Go misbehave, the same codebase runs as a web app: `npx expo start --web` (swap `react-native-maps` for a placeholder list of coordinates on web).
