import { client } from "./client";
import {
  User,
  Search,
  TripMatch,
  TripDetail,
  Booking,
  BookingView,
  CreateTrip,
  Location,
  DriverDocType,
  DriverVerificationView,
  EmergencyContact,
  SosAlert,
  SosDispatchView,
  Review,
  ReviewSummary,
  ShareTripView,
  Gender,
} from "../types";

export const api = {
  login: async (email: string, password: string) =>
    (
      await client.post<{ token: string; user: User }>("/auth/login", {
        email,
        password,
      })
    ).data,

  register: async (
    name: string,
    email: string,
    password: string,
    phone?: string,
    gender?: Gender,
  ) =>
    (
      await client.post<{ token: string; user: User }>("/auth/register", {
        name,
        email,
        password,
        phone,
        gender,
      })
    ).data,

  me: async () => (await client.get<User>("/me")).data,

  updateGender: async (gender: Gender) =>
    (await client.put<User>("/me/gender", { gender })).data,

  driverVerificationStatus: async () =>
    (await client.get<DriverVerificationView>("/driver-verification")).data,

  verifyDriverId: async (
    docType: DriverDocType,
    docNumber: string,
    holderName?: string,
  ) =>
    (
      await client.post<DriverVerificationView>("/driver-verification", {
        docType,
        docNumber,
        holderName,
      })
    ).data,

  emergencyContacts: async () =>
    (await client.get<EmergencyContact[]>("/emergency-contacts")).data,

  addEmergencyContact: async (
    name: string,
    phone: string,
    relation?: string,
  ) =>
    (
      await client.post<EmergencyContact>("/emergency-contacts", {
        name,
        phone,
        relation,
      })
    ).data,

  deleteEmergencyContact: async (id: number) => {
    await client.delete(`/emergency-contacts/${id}`);
  },

  sosAlerts: async () => (await client.get<SosAlert[]>("/sos")).data,

  triggerSos: async (payload: {
    bookingId?: number;
    tripId?: number;
    lat?: number;
    lng?: number;
    note?: string;
  }) => (await client.post<SosDispatchView>("/sos", payload)).data,

  resolveSos: async (id: number) =>
    (await client.post<SosAlert>(`/sos/${id}/resolve`)).data,

  search: async (search: Search) =>
    (await client.post<TripMatch[]>("/trips/search", search)).data,

  trip: async (id: number) =>
    (await client.get<TripDetail>(`/trips/${id}`)).data,

  createTrip: async (trip: CreateTrip) =>
    (await client.post<TripDetail>("/trips", trip)).data,

  myTrips: async () => (await client.get<TripDetail[]>("/trips/mine")).data,

  cancelTrip: async (id: number) =>
    (await client.post<TripDetail>(`/trips/${id}/cancel`)).data,

  startTrip: async (id: number) =>
    (await client.post<TripDetail>(`/trips/${id}/start`)).data,

  completeTrip: async (id: number) =>
    (await client.post<TripDetail>(`/trips/${id}/complete`)).data,

  shareTrip: async (id: number) =>
    (await client.get<ShareTripView>(`/trips/${id}/share`)).data,

  request: async (
    id: number,
    pickup: Location,
    dropoff: Location,
    seats: number,
  ) =>
    (
      await client.post<Booking>(`/trips/${id}/bookings`, {
        pickup,
        dropoff,
        seats,
      })
    ).data,

  myBookings: async () =>
    (await client.get<BookingView[]>("/bookings/mine")).data,

  inbox: async (id: number) =>
    (await client.get<Booking[]>(`/trips/${id}/bookings`)).data,

  bookingAction: async (id: number, action: "accept" | "reject" | "cancel") =>
    (await client.post<Booking>(`/bookings/${id}/${action}`)).data,

  createReview: async (
    tripId: number,
    revieweeId: number,
    rating: number,
    comment?: string,
  ) =>
    (
      await client.post<Review>("/reviews", {
        tripId,
        revieweeId,
        rating,
        comment,
      })
    ).data,

  userReviews: async (userId: number) =>
    (await client.get<ReviewSummary>(`/reviews/user/${userId}`)).data,
};
