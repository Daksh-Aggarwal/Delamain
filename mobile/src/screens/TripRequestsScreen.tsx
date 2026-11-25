import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, RefreshControl, Share, Platform } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { TripDetail, Booking } from "../types";
import {
  type as t,
  shared as s,
  colors as c,
  short,
  dateLabel,
  timeLabel,
  useResponsive,
  shadows,
} from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Empty,
  Loading,
  Button,
  Confirm,
  StatusBadge,
  Icon,
  FadeInView,
} from "../components/UI";
import BookingCard from "../components/BookingCard";
import RouteMap from "../components/RouteMap";
import ReviewModal from "../components/ReviewModal";

export default function TripRequestsScreen({ navigation, route }: any) {
  const id = route.params.id;
  const { contentPadding } = useResponsive();
  const [detail, setDetail] = useState<TripDetail | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const [cancel, setCancel] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<{
    id: number;
    name: string;
  } | null>(null);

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

  const startTrip = async () => {
    setBusy(-2);
    setError("");
    try {
      await api.startTrip(id);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const completeTrip = async () => {
    setBusy(-3);
    setError("");
    try {
      await api.completeTrip(id);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const shareTrip = async () => {
    try {
      const data = await api.shareTrip(id);
      if (Platform.OS === "web") {
        if (navigator.share) {
          await navigator.share({
            title: "Blah Blah Carpool",
            text: data.shareText,
          });
        } else {
          await navigator.clipboard.writeText(data.shareText);
          alert("Trip details copied to clipboard!");
        }
      } else {
        await Share.share({ message: data.shareText });
      }
    } catch {
      // share dismissed
    }
  };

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
        title={
          detail
            ? `${short(detail.trip.originLabel)} → ${short(detail.trip.destLabel)}`
            : "Trip requests"
        }
        back={() => navigation.goBack()}
      />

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
          <FadeInView>
            <View style={{ gap: 20 }}>
              {/* Trip Schedule & Status Bar */}
              <View
                style={[
                  s.card,
                  s.row,
                  shadows.sm,
                  {
                    justifyContent: "space-between",
                    padding: 14,
                    borderRadius: 14,
                    flexWrap: "wrap",
                    gap: 12,
                    backgroundColor: c.surface,
                  },
                ]}
              >
                <View style={[s.row, { gap: 10 }]}>
                  <StatusBadge status={detail.trip.status} />
                  <View style={[s.row, { gap: 6 }]}>
                    <Icon name="calendar" size={14} color={c.muted} />
                    <Text style={[t["body-6"], { fontWeight: "600", color: c.ink }]}>
                      {dateLabel(detail.trip.departureTime)} ·{" "}
                      {timeLabel(detail.trip.departureTime)}
                    </Text>
                  </View>
                </View>

                <View style={[s.row, { gap: 8, flexWrap: "wrap" }]}>
                  {detail.trip.status === "OPEN" && (
                    <Button
                      size="sm"
                      loading={busy === -2}
                      disabled={busy !== null}
                      onPress={() => void startTrip()}
                    >
                      Start Trip (En Route)
                    </Button>
                  )}
                  {detail.trip.status === "EN_ROUTE" && (
                    <Button
                      size="sm"
                      loading={busy === -3}
                      disabled={busy !== null}
                      onPress={() => void completeTrip()}
                    >
                      Complete Trip (Arrived)
                    </Button>
                  )}
                  <Button
                    secondary
                    size="sm"
                    onPress={() => void shareTrip()}
                  >
                    Share ↗
                  </Button>
                  <Button
                    secondary
                    size="sm"
                    disabled={loading}
                    onPress={() => void load()}
                  >
                    Refresh
                  </Button>
                </View>
              </View>

              {/* Map Preview */}
              <View
                style={[
                  s.card,
                  shadows.sm,
                  {
                    height: 300,
                    padding: 0,
                    overflow: "hidden",
                    borderRadius: 18,
                    backgroundColor: c.surface,
                  },
                ]}
              >
                <RouteMap
                  points={detail.points}
                  pickup={{ ...detail.points[0], label: detail.trip.originLabel }}
                  dropoff={{
                    ...detail.points[detail.points.length - 1],
                    label: detail.trip.destLabel,
                  }}
                />
              </View>

              {/* Passenger Requests Section */}
              <View style={{ gap: 14 }}>
                <View
                  style={[
                    s.row,
                    { justifyContent: "space-between", alignItems: "center" },
                  ]}
                >
                  <Text style={[t["heading-5"], { fontWeight: "700" }]}>
                    Passenger booking requests
                  </Text>
                  <Text style={[t["caption-5"], { color: c.muted }]}>
                    {bookings.length} request{bookings.length === 1 ? "" : "s"} total
                  </Text>
                </View>

                {!bookings.length ? (
                  <Empty
                    title="No passenger requests yet"
                    body="When riders along your route request a seat, their details will appear here for you to accept or decline."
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
                      onReview={() =>
                        setReviewTarget({ id: b.riderId, name: b.riderName })
                      }
                      onShare={() => void shareTrip()}
                    />
                  ))
                )}
              </View>

              {/* Cancel Trip Button */}
              {detail.trip.status === "OPEN" && (
                <View
                  style={{
                    paddingTop: 12,
                    borderTopWidth: 1,
                    borderTopColor: c.line,
                  }}
                >
                  <Button
                    danger
                    secondary
                    disabled={busy !== null}
                    onPress={() => setCancel(true)}
                  >
                    Cancel this entire trip
                  </Button>
                </View>
              )}
            </View>
          </FadeInView>
        )
      )}

      <Confirm
        visible={cancel}
        title="Cancel this trip?"
        body="All pending and accepted passenger bookings on this route will be cancelled immediately."
        busy={busy === -1}
        onClose={() => setCancel(false)}
        onConfirm={() => void cancelTrip()}
      />

      {reviewTarget && (
        <ReviewModal
          visible={reviewTarget !== null}
          tripId={id}
          revieweeId={reviewTarget.id}
          revieweeName={reviewTarget.name}
          role="passenger"
          onClose={() => setReviewTarget(null)}
          onSubmitted={() => void load()}
        />
      )}
    </ScrollView>
  );
}
