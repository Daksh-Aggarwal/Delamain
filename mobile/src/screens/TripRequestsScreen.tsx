import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { TripDetail, Booking } from "../types";
import { type as t, shared as s, short, dateLabel, timeLabel } from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Empty,
  Loading,
  Button,
  Confirm,
  StatusBadge,
} from "../components/UI";
import BookingCard from "../components/BookingCard";
import RouteMap from "../components/RouteMap";
export default function TripRequestsScreen({ navigation, route }: any) {
  const id = route.params.id;
  const [detail, setDetail] = useState<TripDetail | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const [cancel, setCancel] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [d, b] = await Promise.all([api.trip(id), api.inbox(id)]);
      setDetail(d);
      setBookings(b);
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
  const action = async (b: Booking, a: "accept" | "reject") => {
    setBusy(b.id);
    setError("");
    try {
      await api.bookingAction(b.id, a);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };
  const cancelTrip = async () => {
    setBusy(-1);
    setError("");
    try {
      await api.cancelTrip(id);
      setCancel(false);
      await load();
    } catch (e) {
      setCancel(false);
      setError(errorMessage(e));
    } finally {
      setBusy(null);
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
        eyebrow="YOUR TRIP, YOUR COMPANY"
        title={
          detail
            ? `${short(detail.trip.originLabel)} → ${short(detail.trip.destLabel)}`
            : "Trip requests"
        }
        back={() => navigation.goBack()}
      />
      <Button
        secondary
        disabled={loading}
        onPress={() => void load()}
        style={{ alignSelf: "flex-start" }}
      >
        Refresh requests
      </Button>
      <ErrorBox message={error} />
      {error && (
        <Button secondary onPress={() => void load()}>
          Refresh trip
        </Button>
      )}
      {loading ? (
        <Loading />
      ) : (
        detail && (
          <>
            <View style={[s.row, { gap: 16, flexWrap: "wrap" }]}>
              <StatusBadge status={detail.trip.status} />
              <Text style={t["body-6"]}>
                {dateLabel(detail.trip.departureTime)} ·{" "}
                {timeLabel(detail.trip.departureTime)}
              </Text>
            </View>
            <View style={{ height: 300 }}>
              <RouteMap
                points={detail.points}
                pickup={{ ...detail.points[0], label: detail.trip.originLabel }}
                dropoff={{
                  ...detail.points[detail.points.length - 1],
                  label: detail.trip.destLabel,
                }}
              />
            </View>
            <Text style={t["heading-5"]}>Passenger requests</Text>
            {!bookings.length ? (
              <Empty
                title="A little company is on the way"
                body="New passenger requests will appear here. Pull down to refresh."
              />
            ) : (
              bookings.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  driver
                  busy={busy === b.id}
                  onAccept={() => void action(b, "accept")}
                  onReject={() => void action(b, "reject")}
                />
              ))
            )}
            {detail.trip.status === "OPEN" && (
              <Button
                danger
                disabled={busy !== null}
                onPress={() => setCancel(true)}
              >
                Cancel this trip
              </Button>
            )}
          </>
        )
      )}
      <Confirm
        visible={cancel}
        title="Cancel this trip?"
        body="All pending and accepted passenger bookings will be cancelled too."
        busy={busy === -1}
        onClose={() => setCancel(false)}
        onConfirm={() => void cancelTrip()}
      />
    </ScrollView>
  );
}
