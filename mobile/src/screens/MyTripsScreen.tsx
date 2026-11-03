import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { TripDetail } from "../types";
import {
  type as t,
  shared as s,
  colors as c,
  dateLabel,
  timeLabel,
  short,
  money,
} from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Loading,
  Empty,
  Button,
  StatusBadge,
} from "../components/UI";
export default function MyTripsScreen({ navigation, route }: any) {
  const [trips, setTrips] = useState<TripDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setTrips(await api.myTrips());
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
  return (
    <ScrollView
      contentContainerStyle={s.page}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={() => void load()} />
      }
    >
      <ScreenHeading
        eyebrow="YOU'RE IN THE DRIVER'S SEAT"
        title="My trips"
        body="Your upcoming plans and the people joining you."
      />
      {route.params?.created && (
        <Text
          style={{
            ...s.card,
            ...t["body-3"],
            backgroundColor: c.pale,
            color: c.green,
          }}
        >
          Your ride is published. Riders can now find it along your route.
        </Text>
      )}
      <ErrorBox message={error} />
      {error && (
        <Button secondary onPress={() => void load()}>
          Try again
        </Button>
      )}
      {loading ? (
        <Loading />
      ) : !trips.length && !error ? (
        <Empty
          title="Your next drive could be a shared one"
          body="Add your route, choose a departure and make a little room for company."
          action="Offer my first ride"
          onPress={() => navigation.getParent()?.navigate("Offer")}
        />
      ) : (
        trips.map(({ trip, seatsLeft, pendingCount }) => (
          <View key={trip.id} style={[s.card, { gap: 24 }]}>
            <View style={[s.row, { justifyContent: "space-between", gap: 16 }]}>
              <Text style={[t["heading-5"], { flex: 1 }]}>
                {short(trip.originLabel)} → {short(trip.destLabel)}
              </Text>
              <StatusBadge status={trip.status} />
            </View>
            <View style={[s.row, { gap: 24, flexWrap: "wrap" }]}>
              <Text style={t["body-6"]}>
                {dateLabel(trip.departureTime)} ·{" "}
                {timeLabel(trip.departureTime)}
              </Text>
              <Text style={t["body-6"]}>
                {seatsLeft} of {trip.seatsTotal} seats free across the full
                route
              </Text>
              <Text style={t["body-6"]}>
                {money(trip.totalPrice)} / full route
              </Text>
            </View>
            <Button
              secondary
              onPress={() =>
                navigation.navigate("TripRequests", { id: trip.id })
              }
              icon="arrow"
            >
              {pendingCount
                ? `View ${pendingCount} pending ${pendingCount === 1 ? "request" : "requests"}`
                : "View trip & requests"}
            </Button>
          </View>
        ))
      )}
    </ScrollView>
  );
}
