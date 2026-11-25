export type Location = { lat: number; lng: number; label: string };
export type DriverDocType = "AADHAAR" | "PAN" | "PASSPORT" | "DRIVING_LICENSE";
export type Gender = "MALE" | "FEMALE" | "OTHER";
export type LuggageCapacity = "NO_LUGGAGE" | "SMALL" | "LARGE";
export type TripStatus = "OPEN" | "EN_ROUTE" | "CANCELLED" | "COMPLETED";
export type BookingStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED" | "COMPLETED";

export type User = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  gender?: Gender;
  driverVerified?: boolean;
  driverDocType?: DriverDocType | null;
  driverDocMasked?: string | null;
  driverVerifiedAt?: string | null;
  averageRating?: number;
  totalReviews?: number;
  co2SavedKg?: number;
  completedRides?: number;
};

export type DriverVerificationView = {
  verified: boolean;
  docType: DriverDocType | null;
  maskedNumber: string | null;
  holderName: string | null;
  referenceId: string | null;
  verifiedAt: string | null;
  mode: string;
  message: string;
};

export type EmergencyContact = {
  id: number;
  userId: number;
  name: string;
  phone: string;
  relation?: string | null;
};

export type SosAlert = {
  id: number;
  userId: number;
  tripId?: number | null;
  bookingId?: number | null;
  lat?: number | null;
  lng?: number | null;
  note?: string | null;
  status: "ACTIVE" | "RESOLVED";
  createdAt: string;
  resolvedAt?: string | null;
};

export type SosHelpline = { label: string; number: string };

export type SosDispatchView = {
  alert: SosAlert;
  contactsNotified: EmergencyContact[];
  helplines: SosHelpline[];
  driverName?: string | null;
  routeLabel?: string | null;
  message: string;
};

export type Trip = {
  id: number;
  driverId: number;
  driverName: string;
  driverVerified?: boolean;
  originLabel: string;
  destLabel: string;
  departureTime: string;
  seatsTotal: number;
  totalPrice: number;
  routeLengthM: number;
  status: TripStatus;
  womenOnly?: boolean;
  vehicleModel?: string | null;
  vehicleNumber?: string | null;
  luggageCapacity?: LuggageCapacity;
  musicAllowed?: boolean;
  acAvailable?: boolean;
  noSmoking?: boolean;
  petsAllowed?: boolean;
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
  driverRating?: number;
  driverReviewCount?: number;
  co2SavingsEstimatedKg?: number;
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
  driverRating?: number;
  driverReviewCount?: number;
  co2SavingsKg?: number;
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
  status: BookingStatus;
};

export type BookingView = { booking: Booking; trip: Trip };

export type CreateTrip = {
  originLabel: string;
  destLabel: string;
  departureTime: string;
  seats: number;
  totalPrice: number;
  points: Location[];
  womenOnly?: boolean;
  vehicleModel?: string;
  vehicleNumber?: string;
  luggageCapacity?: LuggageCapacity;
  musicAllowed?: boolean;
  acAvailable?: boolean;
  noSmoking?: boolean;
  petsAllowed?: boolean;
};

export type Review = {
  id: number;
  tripId: number;
  reviewerId: number;
  reviewerName: string;
  revieweeId: number;
  revieweeName: string;
  rating: number;
  comment?: string;
  createdAt: string;
};

export type ReviewSummary = {
  averageRating: number;
  totalReviews: number;
  reviews: Review[];
};

export type ShareTripView = {
  tripId: number;
  shareText: string;
  driverName: string;
  origin: string;
  destination: string;
  departureTime: string;
  vehicleDetails: string;
  status: TripStatus;
  co2SavingsEstimatedKg: number;
};
