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
  ) =>
    (
      await client.post<{ token: string; user: User }>("/auth/register", {
        name,
        email,
        password,
        phone,
      })
    ).data,
  me: async () => (await client.get<User>("/me")).data,
  search: async (search: Search) =>
    (await client.post<TripMatch[]>("/trips/search", search)).data,
  trip: async (id: number) =>
    (await client.get<TripDetail>(`/trips/${id}`)).data,
  createTrip: async (trip: CreateTrip) =>
    (await client.post<TripDetail>("/trips", trip)).data,
  myTrips: async () => (await client.get<TripDetail[]>("/trips/mine")).data,
  cancelTrip: async (id: number) =>
    (await client.post<TripDetail>(`/trips/${id}/cancel`)).data,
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
};
