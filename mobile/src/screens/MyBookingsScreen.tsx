import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { BookingView } from "../types";
import { type as t, shared as s, colors as c } from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Loading,
  Empty,
  Button,
  Confirm,
} from "../components/UI";
import BookingCard from "../components/BookingCard";
export default function MyBookingsScreen({ navigation, route }: any) {
  const [bookings, setBookings] = useState<BookingView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancel, setCancel] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setBookings(await api.myBookings());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );
  const cancelBooking = async () => {
    if (cancel === null) return;
    setBusy(true);
    setError("");
    try {
      await api.bookingAction(cancel, "cancel");
      setCancel(null);
      await load();
    } catch (e) {
      setCancel(null);
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <ScrollView
      contentContainerStyle={s.page}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={() => void load()} />
      }
    >
      <ScreenHeading
        eyebrow="YOUR SEAT ON THE ROAD"
        title="My bookings"
        body="All your shared journeys, from the first request to the road ahead."
      />
      {route.params?.requested &&
        bookings.some((x) => x.booking.status === "PENDING") && (
          <View style={[s.card, { backgroundColor: c.pale, gap: 8 }]}>
            <Text style={[t["heading-6"], { color: c.green }]}>
              Your request is with the driver.
            </Text>
            <Text style={t["body-6"]}>
              Refresh your bookings to see their decision. Your seat is reserved
              once accepted.
            </Text>
          </View>
        )}
      <Button
        secondary
        disabled={loading}
        onPress={() => void load()}
        style={{ alignSelf: "flex-start" }}
      >
        Refresh bookings
      </Button>
      <ErrorBox message={error} />
      {error && (
        <Button secondary onPress={() => void load()}>
          Try again
        </Button>
      )}
      {loading ? (
        <Loading />
      ) : !bookings.length && !error ? (
        <Empty
          title="Your next journey is waiting"
          body="Find a ride along your route and send a seat request. Your plans will appear here."
          action="Find a ride"
          onPress={() => navigation.navigate("Find")}
        />
      ) : (
        ["PENDING", "ACCEPTED", "REJECTED", "CANCELLED"].map((status) => {
          const group = bookings.filter((x) => x.booking.status === status);
          return group.length ? (
            <View key={status} style={{ gap: 16 }}>
              <Text style={t["caption-3"]}>
                {status} · {group.length}
              </Text>
              {group.map(({ booking, trip }) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  trip={trip}
                  busy={busy}
                  onCancel={() => setCancel(booking.id)}
                />
              ))}
            </View>
          ) : null;
        })
      )}
      <Confirm
        visible={cancel !== null}
        title="Cancel your seat request?"
        body="Your request will be cancelled and any reserved seats released."
        busy={busy}
        onClose={() => setCancel(null)}
        onConfirm={() => void cancelBooking()}
      />
    </ScrollView>
  );
}
