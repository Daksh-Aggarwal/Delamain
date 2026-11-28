import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, Share, Platform } from "react-native";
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
  useResponsive,
  shadows,
} from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Loading,
  Button,
  Avatar,
  Icon,
  VerifiedBadge,
  RatingBadge,
  WomenOnlyBadge,
  EcoBadge,
  AmenityChip,
  FadeInView,
} from "../components/UI";
import RouteMap from "../components/RouteMap";

export default function TripDetailScreen({ navigation, route }: any) {
  const { id, match, search } = route.params as {
    id: number;
    match: TripMatch;
    search: Search;
  };
  const { isDesktop, contentPadding } = useResponsive();
  const [detail, setDetail] = useState<TripDetail | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const shareTrip = async () => {
    try {
      const data = await api.shareTrip(id);
      if (Platform.OS === "web") {
        if (navigator.share) {
          await navigator.share({
            title: "Delamain Carpool",
            text: data.shareText,
          });
        } else {
          await navigator.clipboard.writeText(data.shareText);
          alert("Ride details copied to clipboard!");
        }
      } else {
        await Share.share({ message: data.shareText });
      }
    } catch {
      // share cancelled or dismissed
    }
  };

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
    <ScrollView
      contentContainerStyle={[
        s.page,
        {
          padding: contentPadding,
          gap: 24,
        },
      ]}
    >
      <ScreenHeading
        title="Trip details"
        back={() => navigation.goBack()}
      />
      <ErrorBox message={error} />

      {loading ? (
        <Loading />
      ) : detail ? (
        <FadeInView>
          <View
            style={{
              flexDirection: isDesktop ? "row" : "column",
              gap: 24,
              alignItems: "flex-start",
            }}
          >
            {/* Interactive Route Map Container */}
            <View
              style={[
                s.card,
                shadows.sm,
                {
                  flex: 1,
                  width: "100%",
                  minHeight: isDesktop ? 440 : 260,
                  padding: 0,
                  overflow: "hidden",
                  borderRadius: 16,
                  backgroundColor: c.surface,
                },
              ]}
            >
              <RouteMap
                points={detail.points}
                pickup={search.pickup}
                dropoff={search.dropoff}
              />
            </View>

            {/* Booking & Fare Details Card */}
            <View
              style={[
                s.card,
                shadows.md,
                {
                  width: isDesktop ? 440 : "100%",
                  gap: 20,
                  padding: 24,
                  borderRadius: 20,
                  backgroundColor: c.surface,
                },
              ]}
            >
              {/* Driver Information */}
              <View
                style={[
                  s.row,
                  {
                    gap: 14,
                    paddingBottom: 16,
                    borderBottomWidth: 1,
                    borderBottomColor: c.lineLight,
                  },
                ]}
              >
                <Avatar name={detail.trip.driverName} size={48} />
                <View style={{ gap: 4, flex: 1 }}>
                  <View
                    style={[
                      s.row,
                      { gap: 8, flexWrap: "wrap", alignItems: "center" },
                    ]}
                  >
                    <Text
                      style={[
                        t["heading-6"],
                        { fontWeight: "700", fontSize: 16 },
                      ]}
                    >
                      {detail.trip.driverName}
                    </Text>
                    {detail.trip.driverVerified && (
                      <VerifiedBadge label="Verified Driver" />
                    )}
                    <RatingBadge
                      rating={detail.driverRating}
                      count={detail.driverReviewCount}
                    />
                  </View>
                </View>
              </View>

              {/* Vehicle & Ride Features */}
              <View style={[s.row, { gap: 6, flexWrap: "wrap" }]}>
                {detail.trip.womenOnly && <WomenOnlyBadge />}
                {detail.trip.vehicleModel && (
                  <AmenityChip
                    label={`${detail.trip.vehicleModel}${detail.trip.vehicleNumber ? " (" + detail.trip.vehicleNumber + ")" : ""}`}
                    icon="car"
                  />
                )}
                {detail.trip.luggageCapacity && (
                  <AmenityChip
                    label={
                      detail.trip.luggageCapacity === "NO_LUGGAGE"
                        ? "No luggage"
                        : detail.trip.luggageCapacity === "LARGE"
                          ? "Large luggage"
                          : "Small bag"
                    }
                    icon="luggage"
                  />
                )}
                {detail.trip.acAvailable && (
                  <AmenityChip label="AC" icon="snowflake" />
                )}
                {detail.trip.musicAllowed && (
                  <AmenityChip label="Music" icon="music" />
                )}
                {detail.trip.noSmoking && (
                  <AmenityChip label="No smoking" icon="no-smoking" />
                )}
                {detail.trip.petsAllowed && (
                  <AmenityChip label="Pets" icon="paw" />
                )}
                {detail.co2SavingsEstimatedKg !== undefined &&
                  detail.co2SavingsEstimatedKg > 0 && (
                    <EcoBadge kg={detail.co2SavingsEstimatedKg} />
                  )}
              </View>

              {/* Departure Schedule */}
              <View style={{ gap: 2 }}>
                <Text
                  style={[
                    t["heading-5"],
                    { fontWeight: "800", color: c.ink },
                  ]}
                >
                  {timeLabel(detail.trip.departureTime)} ·{" "}
                  {dateLabel(detail.trip.departureTime)}
                </Text>
                <Text style={[t["body-6"], { color: c.muted }]}>
                  {short(detail.trip.originLabel)} →{" "}
                  {short(detail.trip.destLabel)}
                </Text>
              </View>

              {/* Ride Segment Details */}
              <View
                style={{
                  backgroundColor: c.bgSubtle,
                  padding: 16,
                  borderRadius: 14,
                  gap: 12,
                  borderWidth: 1,
                  borderColor: c.lineLight,
                }}
              >
                <View style={[s.row, { gap: 12 }]}>
                  <View style={{ alignItems: "center", width: 16 }}>
                    <View
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 99,
                        borderWidth: 2,
                        borderColor: c.green,
                        backgroundColor: "#DCFCE7",
                      }}
                    />
                    <View
                      style={{
                        width: 1.5,
                        height: 36,
                        backgroundColor: c.line,
                        marginVertical: 2,
                      }}
                    />
                    <View
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 2,
                        borderWidth: 2,
                        borderColor: c.amber,
                        backgroundColor: "#FEF3C7",
                      }}
                    />
                  </View>
                  <View
                    style={{
                      flex: 1,
                      justifyContent: "space-between",
                      height: 60,
                    }}
                  >
                    <View>
                      <Text
                        numberOfLines={1}
                        style={[t["title-3"], { fontSize: 13 }]}
                      >
                        {search.pickup.label}
                      </Text>
                      <Text style={[t["caption-5"], { fontSize: 11 }]}>
                        Pickup point
                      </Text>
                    </View>
                    <View>
                      <Text
                        numberOfLines={1}
                        style={[t["title-3"], { fontSize: 13 }]}
                      >
                        {search.dropoff.label}
                      </Text>
                      <Text style={[t["caption-5"], { fontSize: 11 }]}>
                        Dropoff point
                      </Text>
                    </View>
                  </View>
                </View>

                <View
                  style={[
                    s.row,
                    {
                      gap: 6,
                      backgroundColor: c.surface,
                      padding: 8,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: c.lineLight,
                    },
                  ]}
                >
                  <Icon name="route" size={14} color={c.green} />
                  <Text
                    style={[
                      t["body-6"],
                      { fontSize: 12, color: c.inkSecondary },
                    ]}
                  >
                    {(
                      (match.dropoffProgressM - match.pickupProgressM) /
                      1000
                    ).toFixed(1)}{" "}
                    km travel together along driver route
                  </Text>
                </View>
              </View>

              {/* Fare Calculation Breakdown */}
              <View style={{ gap: 10 }}>
                <Text
                  style={[
                    t["caption-3"],
                    { color: c.muted, letterSpacing: 0.8 },
                  ]}
                >
                  TRANSPARENT FARE BREAKDOWN
                </Text>
                <View
                  style={[s.row, { justifyContent: "space-between" }]}
                >
                  <Text style={[t["body-6"], { color: c.muted }]}>
                    Full route ({(detail.trip.routeLengthM / 1000).toFixed(1)}{" "}
                    km)
                  </Text>
                  <Text style={[t["body-6"], { color: c.muted }]}>
                    {money(detail.trip.totalPrice)}
                  </Text>
                </View>
                <View
                  style={[s.row, { justifyContent: "space-between" }]}
                >
                  <Text style={[t["body-3"], { fontWeight: "500" }]}>
                    Your segment × {search.seats}{" "}
                    {search.seats === 1 ? "seat" : "seats"}
                  </Text>
                  <Text
                    style={[
                      t["heading-5"],
                      { color: c.green, fontWeight: "800", fontSize: 20 },
                    ]}
                  >
                    {money(match.fare * search.seats)}
                  </Text>
                </View>
                <Text
                  style={[
                    t["caption-5"],
                    { color: c.muted, fontSize: 11 },
                  ]}
                >
                  No in-app payments. Fares are pro-rated and settled directly
                  with the driver.
                </Text>
              </View>

              {/* Action Button */}
              <View style={[s.row, { gap: 12 }]}>
                <Button
                  onPress={() => void request()}
                  loading={busy}
                  disabled={detail.trip.status !== "OPEN"}
                  icon="arrow"
                  size="lg"
                  style={{ flex: 1 }}
                >
                  Request {search.seats === 1 ? "1 seat" : `${search.seats} seats`}
                </Button>
                <Button
                  secondary
                  onPress={() => void shareTrip()}
                  style={{ paddingHorizontal: 16 }}
                >
                  Share ↗
                </Button>
              </View>

              <Text
                style={[
                  t["caption-5"],
                  { textAlign: "center", color: c.muted },
                ]}
              >
                Your request is sent to {detail.trip.driverName}. You can cancel
                anytime.
              </Text>
            </View>
          </View>
        </FadeInView>
      ) : (
        <Button secondary onPress={() => void load()}>
          Try again
        </Button>
      )}
    </ScrollView>
  );
}
