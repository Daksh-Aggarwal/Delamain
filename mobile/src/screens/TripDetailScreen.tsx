import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, useWindowDimensions } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { TripDetail, TripMatch, Search } from "../types";
import {
  type as t,
  shared as s,
  colors as c,
  money,
  timeLabel,
  dateLabel,
  short,
} from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Loading,
  Button,
  Avatar,
  Icon,
} from "../components/UI";
import RouteMap from "../components/RouteMap";
export default function TripDetailScreen({ navigation, route }: any) {
  const { id, match, search } = route.params as {
    id: number;
    match: TripMatch;
    search: Search;
  };
  const wide = useWindowDimensions().width > 1100;
  const [detail, setDetail] = useState<TripDetail | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setDetail(await api.trip(id));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );
  const request = async () => {
    setBusy(true);
    setError("");
    try {
      await api.request(id, search.pickup, search.dropoff, search.seats);
      navigation.popToTop();
      navigation.getParent()?.navigate("Bookings", { requested: true });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <ScrollView contentContainerStyle={s.page}>
      <ScreenHeading
        title="A closer look at your ride"
        eyebrow="GOOD COMPANY AHEAD"
        back={() => navigation.goBack()}
      />
      <ErrorBox message={error} />
      {loading ? (
        <Loading />
      ) : detail ? (
        <View style={{ flexDirection: wide ? "row" : "column", gap: 24 }}>
          <View style={{ flex: 1, minHeight: 400 }}>
            <RouteMap
              points={detail.points}
              pickup={search.pickup}
              dropoff={search.dropoff}
            />
          </View>
          <View style={[s.card, { width: wide ? 380 : "100%", gap: 24 }]}>
            <View style={[s.row, { gap: 12 }]}>
              <Avatar name={detail.trip.driverName} size={48} />
              <View>
                <Text style={t["heading-6"]}>{detail.trip.driverName}</Text>
                <Text style={t["body-6"]}>Your driver</Text>
              </View>
            </View>
            <View style={{ gap: 8 }}>
              <Text style={t["heading-5"]}>
                {short(detail.trip.originLabel)} →{" "}
                {short(detail.trip.destLabel)}
              </Text>
              <Text style={t["body-6"]}>
                {dateLabel(detail.trip.departureTime)} ·{" "}
                {timeLabel(detail.trip.departureTime)}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: c.bg,
                padding: 16,
                borderRadius: 8,
                gap: 16,
              }}
            >
              <View style={[s.row, { gap: 12 }]}>
                <Icon name="route" color={c.green} />
                <View style={{ flex: 1, gap: 8 }}>
                  <Text style={t["title-3"]}>{search.pickup.label}</Text>
                  <Text style={t["body-6"]}>
                    ↓{" "}
                    {(
                      (match.dropoffProgressM - match.pickupProgressM) /
                      1000
                    ).toFixed(1)}{" "}
                    km together
                  </Text>
                  <Text style={t["title-3"]}>{search.dropoff.label}</Text>
                </View>
              </View>
              <Text style={t["caption-5"]}>
                Pickup {(match.pickupOffsetM / 1000).toFixed(1)} km · Dropoff{" "}
                {(match.dropoffOffsetM / 1000).toFixed(1)} km from the route
              </Text>
            </View>
            <View style={{ gap: 12 }}>
              <Text style={t["caption-3"]}>YOUR FARE, FAIRLY SHARED</Text>
              <View style={[s.row, { justifyContent: "space-between" }]}>
                <Text style={t["body-6"]}>
                  Full route · {(detail.trip.routeLengthM / 1000).toFixed(1)} km
                </Text>
                <Text style={t["body-6"]}>{money(detail.trip.totalPrice)}</Text>
              </View>
              <View style={[s.row, { justifyContent: "space-between" }]}>
                <Text style={t["body-3"]}>
                  Your share × {search.seats}{" "}
                  {search.seats === 1 ? "seat" : "seats"}
                </Text>
                <Text style={[t["heading-5"], { color: c.green }]}>
                  {money(match.fare * search.seats)}
                </Text>
              </View>
              <Text style={t["caption-5"]}>
                The server confirms your fare and availability when you request.
                Only accepted bookings reserve seats.
              </Text>
            </View>
            <Button
              onPress={() => void request()}
              loading={busy}
              disabled={detail.trip.status !== "OPEN"}
              icon="arrow"
            >
              Request {search.seats === 1 ? "a seat" : `${search.seats} seats`}
            </Button>
            <Text style={[t["caption-5"], { textAlign: "center" }]}>
              Your driver will accept or decline your request.
            </Text>
          </View>
        </View>
      ) : (
        <Button secondary onPress={() => void load()}>
          Try again
        </Button>
      )}
    </ScrollView>
  );
}
