import React, { useState, useCallback } from "react";
import { View, Text, ScrollView, RefreshControl, Share, Platform } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { BookingView, SosAlert } from "../types";
import {
  type as t,
  shared as s,
  colors as c,
  useResponsive,
  shadows,
} from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Loading,
  Empty,
  Button,
  Confirm,
  Icon,
  FadeInView,
} from "../components/UI";
import BookingCard from "../components/BookingCard";
import SosModal from "../components/SosModal";
import ReviewModal from "../components/ReviewModal";

export default function MyBookingsScreen({ navigation, route }: any) {
  const { contentPadding } = useResponsive();
  const [bookings, setBookings] = useState<BookingView[]>([]);
  const [activeSos, setActiveSos] = useState<SosAlert | null>(null);
  const [sosTarget, setSosTarget] = useState<BookingView | null>(null);
  const [reviewBooking, setReviewBooking] = useState<BookingView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancel, setCancel] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const shareRide = async (bv: BookingView) => {
    try {
      const data = await api.shareTrip(bv.trip.id);
      if (Platform.OS === "web") {
        if (navigator.share) {
          await navigator.share({ title: "My Carpool", text: data.shareText });
        } else {
          await navigator.clipboard.writeText(data.shareText);
          alert("Ride details copied to clipboard!");
        }
      } else {
        await Share.share({ message: data.shareText });
      }
    } catch {
      // share dismissed
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [bks, alerts] = await Promise.all([
        api.myBookings(),
        api.sosAlerts().catch(() => [] as SosAlert[]),
      ]);
      setBookings(bks);
      setActiveSos(alerts.find((a) => a.status === "ACTIVE") ?? null);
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
        title="My bookings"
        body="Track seat requests and confirmed rides."
      />

      {/* Active Emergency SOS Banner */}
      {activeSos && (
        <View
          style={[
            s.card,
            shadows.md,
            {
              backgroundColor: c.redPale,
              borderColor: "#FECACA",
              borderWidth: 1.5,
              gap: 12,
              padding: 18,
              borderRadius: 16,
            },
          ]}
        >
          <View style={[s.row, { gap: 10 }]}>
            <Icon name="alert" size={22} color={c.red} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[t["heading-6"], { color: c.red, fontWeight: "800" }]}>
                Active Emergency SOS Alert (#{activeSos.id})
              </Text>
              <Text style={[t["body-6"], { color: c.inkSecondary, fontSize: 13 }]}>
                Your emergency contacts have been alerted with your location. Mark yourself safe once the situation is resolved.
              </Text>
            </View>
          </View>
          <Button
            danger
            disabled={busy}
            onPress={() => {
              void (async () => {
                setBusy(true);
                try {
                  await api.resolveSos(activeSos.id);
                  await load();
                } catch (e) {
                  setError(errorMessage(e));
                } finally {
                  setBusy(false);
                }
              })();
            }}
            style={{ alignSelf: "flex-start" }}
            size="sm"
          >
            I’m Safe (Resolve SOS)
          </Button>
        </View>
      )}

      {/* Request Submitted Notification Pill */}
      {route.params?.requested &&
        bookings.some((x) => x.booking.status === "PENDING") && (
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
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[t["title-3"], { color: c.green, fontWeight: "700" }]}>
                Seat request sent to driver!
              </Text>
              <Text style={[t["body-6"], { color: c.muted, fontSize: 12 }]}>
                The driver will review your route segment. Your seat is confirmed once accepted.
              </Text>
            </View>
          </View>
        )}

      {/* Action / Refresh Bar */}
      <View style={[s.row, { justifyContent: "space-between", alignItems: "center" }]}>
        <Text style={[t["body-6"], { color: c.muted, fontWeight: "500" }]}>
          {bookings.length} total reservation{bookings.length === 1 ? "" : "s"}
        </Text>
        <Button
          secondary
          size="sm"
          disabled={loading}
          onPress={() => void load()}
        >
          Refresh bookings
        </Button>
      </View>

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
          title="No bookings yet"
          body="Search for upcoming carpool trips along your corridor and request a seat."
          action="Find a ride"
          onPress={() => navigation.navigate("Find")}
        />
      ) : (
        ["PENDING", "ACCEPTED", "COMPLETED", "REJECTED", "CANCELLED"].map(
          (status) => {
            const group = bookings.filter((x) => x.booking.status === status);
            if (!group.length) return null;

            return (
              <View key={status} style={{ gap: 14, marginTop: 4 }}>
                <View style={[s.row, { gap: 8, alignItems: "center" }]}>
                  <Text
                    style={[
                      t["caption-3"],
                      { letterSpacing: 0.8, color: c.muted },
                    ]}
                  >
                    {status} · {group.length}
                  </Text>
                  <View
                    style={{ flex: 1, height: 1, backgroundColor: c.lineLight }}
                  />
                </View>

                {group.map(({ booking, trip }, idx) => (
                  <FadeInView key={booking.id} delay={idx * 40}>
                    <BookingCard
                      booking={booking}
                      trip={trip}
                      busy={busy}
                      onCancel={() => setCancel(booking.id)}
                      onSos={() => setSosTarget({ booking, trip })}
                      onReview={() => setReviewBooking({ booking, trip })}
                      onShare={() => void shareRide({ booking, trip })}
                    />
                  </FadeInView>
                ))}
              </View>
            );
          },
        )
      )}

      <Confirm
        visible={cancel !== null}
        title="Cancel your seat request?"
        body="Your seat request will be cancelled immediately and any held seats returned to the driver."
        busy={busy}
        onClose={() => setCancel(null)}
        onConfirm={() => void cancelBooking()}
      />

      <SosModal
        visible={sosTarget !== null}
        booking={sosTarget?.booking}
        trip={sosTarget?.trip}
        onClose={() => setSosTarget(null)}
        onResolved={() => void load()}
      />

      {reviewBooking && (
        <ReviewModal
          visible={reviewBooking !== null}
          tripId={reviewBooking.trip.id}
          revieweeId={reviewBooking.trip.driverId}
          revieweeName={reviewBooking.trip.driverName}
          role="driver"
          onClose={() => setReviewBooking(null)}
          onSubmitted={() => void load()}
        />
      )}
    </ScrollView>
  );
}
