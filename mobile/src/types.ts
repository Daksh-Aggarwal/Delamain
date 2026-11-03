export type Location = { lat: number; lng: number; label: string };
export type User = { id: number; name: string; email: string; phone?: string };
export type Trip = {
  id: number;
  driverId: number;
  driverName: string;
  originLabel: string;
  destLabel: string;
  departureTime: string;
  seatsTotal: number;
  totalPrice: number;
  routeLengthM: number;
  status: "OPEN" | "CANCELLED" | "COMPLETED";
};
export type TripPoint = {
  lat: number;
  lng: number;
  cumDistM: number;
  seq: number;
};
export type TripDetail = {
  trip: Trip;
  points: TripPoint[];
  seatsLeft: number;
  pendingCount: number;
};
export type Search = {
  pickup: Location;
  dropoff: Location;
  date: string;
  seats: number;
};
export type TripMatch = {
  trip: Trip;
  driverName: string;
  pickupProgressM: number;
  dropoffProgressM: number;
  pickupOffsetM: number;
  dropoffOffsetM: number;
  fare: number;
  seatsLeft: number;
};
export type Booking = {
  id: number;
  tripId: number;
  riderId: number;
  riderName: string;
  pickupLabel: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLabel: string;
  dropoffLat: number;
  dropoffLng: number;
  pickupProgressM: number;
  dropoffProgressM: number;
  seats: number;
  fare: number;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED";
};
export type BookingView = { booking: Booking; trip: Trip };
export type CreateTrip = {
  originLabel: string;
  destLabel: string;
  departureTime: string;
  seats: number;
  totalPrice: number;
  points: Location[];
};
