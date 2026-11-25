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
  useResponsive,
  shadows,
} from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Loading,
  Empty,
  Button,
  StatusBadge,
  Icon,
  FadeInView,
} from "../components/UI";

export default function MyTripsScreen({ navigation, route }: any) {
  const { contentPadding } = useResponsive();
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
      contentContainerStyle={[
        s.page,
        {
          maxWidth: 960,
          padding: contentPadding,
          gap: 20,
        },
      ]}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={() => void load()} />
      }
    >
      <ScreenHeading
        title="My offered trips"
        body="Review passenger requests and manage your rides."
      />

      {route.params?.created && (
        <View
          style={[
            s.card,
            s.row,
            shadows.sm,
            {
              backgroundColor: c.pale,
              borderColor: "#A7F3D0",
              gap: 12,
              padding: 16,
              borderRadius: 14,
            },
          ]}
        >
          <Icon name="check" size={20} color={c.greenMid} />
          <Text style={[t["body-3"], { color: c.green, flex: 1, fontWeight: "600" }]}>
            Your ride has been published! Passengers along your corridor can now request seats.
          </Text>
        </View>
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
          title="No trips offered yet"
          body="Share your upcoming drives to split fuel costs and meet fellow travelers."
          action="Offer my first ride"
          onPress={() => navigation.getParent()?.navigate("Offer")}
        />
      ) : (
        <View style={{ gap: 16 }}>
          {trips.map(({ trip, seatsLeft, pendingCount }, index) => (
            <FadeInView key={trip.id} delay={index * 50}>
              <View
                style={[
                  s.card,
                  shadows.sm,
                  {
                    gap: 18,
                    padding: 20,
                    borderRadius: 16,
                    backgroundColor: c.surface,
                    borderColor: c.line,
                  },
                ]}
              >
                {/* Header: Origin -> Dest and Status */}
                <View
                  style={[
                    s.row,
                    {
                      justifyContent: "space-between",
                      gap: 16,
                      alignItems: "flex-start",
                    },
                  ]}
                >
                  <View style={[s.row, { gap: 10, flex: 1 }]}>
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        backgroundColor: c.pale,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon name="car" size={16} color={c.green} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          t["heading-5"],
                          { fontWeight: "700", fontSize: 17 },
                        ]}
                      >
                        {short(trip.originLabel)} → {short(trip.destLabel)}
                      </Text>
                      <Text
                        style={[t["caption-5"], { color: c.muted, fontSize: 11 }]}
                      >
                        Trip #{trip.id} · Driver Route
                      </Text>
                    </View>
                  </View>
                  <StatusBadge status={trip.status} />
                </View>

                {/* Details row: Schedule, Seats, Fare */}
                <View
                  style={[
                    s.row,
                    {
                      gap: 14,
                      flexWrap: "wrap",
                      backgroundColor: c.bgSubtle,
                      padding: 12,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: c.lineLight,
                    },
                  ]}
                >
                  <View style={[s.row, { gap: 6 }]}>
                    <Icon name="calendar" size={14} color={c.muted} />
                    <Text style={[t["body-6"], { fontSize: 13, color: c.ink }]}>
                      {dateLabel(trip.departureTime)} · {timeLabel(trip.departureTime)}
                    </Text>
                  </View>

                  <View
                    style={{
                      height: 14,
                      width: 1,
                      backgroundColor: c.line,
                    }}
                  />

                  <View style={[s.row, { gap: 6 }]}>
                    <Icon name="person" size={14} color={c.muted} />
                    <Text style={[t["body-6"], { fontSize: 13, color: c.ink }]}>
                      {seatsLeft} of {trip.seatsTotal} seats open
                    </Text>
                  </View>

                  <View
                    style={{
                      height: 14,
                      width: 1,
                      backgroundColor: c.line,
                    }}
                  />

                  <Text
                    style={[
                      t["body-6"],
                      { fontSize: 13, color: c.green, fontWeight: "600" },
                    ]}
                  >
                    {money(trip.totalPrice)} full route
                  </Text>
                </View>

                {/* Action button */}
                <Button
                  secondary={!pendingCount}
                  onPress={() =>
                    navigation.navigate("TripRequests", { id: trip.id })
                  }
                  icon="arrow"
                  size="md"
                >
                  {pendingCount
                    ? `Review ${pendingCount} pending request${pendingCount === 1 ? "" : "s"}!`
                    : "Manage trip & passenger requests"}
                </Button>
              </View>
            </FadeInView>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
