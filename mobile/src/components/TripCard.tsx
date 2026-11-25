import React from "react";
import { View, Text, Pressable } from "react-native";
import { TripMatch } from "../types";
import {
  type as t,
  shared as s,
  colors as c,
  money,
  short,
  timeLabel,
  dateLabel,
} from "../theme";
import {
  Avatar,
  Icon,
  VerifiedBadge,
  RatingBadge,
  WomenOnlyBadge,
  EcoBadge,
  AmenityChip,
} from "./UI";

export default function TripCard({
  match,
  onPress,
}: {
  match: TripMatch;
  onPress: () => void;
}) {
  const { trip } = match;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ride with ${match.driverName}, ${money(match.fare)} per seat`}
      onPress={onPress}
      style={({
        hovered,
        pressed,
      }: {
        hovered?: boolean;
        pressed: boolean;
      }) => [
        s.card,
        {
          gap: 16,
          borderColor: hovered ? c.green : c.line,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}
    >
      <View style={[s.row, { justifyContent: "space-between", gap: 16 }]}>
        <View style={{ gap: 4 }}>
          <Text style={t["heading-5"]}>{timeLabel(trip.departureTime)}</Text>
          <Text style={t["caption-5"]}>{dateLabel(trip.departureTime)}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={[t["heading-5"], { color: c.green }]}>
            {money(match.fare)}
          </Text>
          <Text style={t["caption-5"]}>per seat · your segment</Text>
        </View>
      </View>

      <View style={[s.row, { gap: 12 }]}>
        <Icon name="route" color={c.green} />
        <Text style={[t["heading-6"], { flex: 1 }]}>
          {short(trip.originLabel)} → {short(trip.destLabel)}
        </Text>
      </View>

      {/* Driver info + rating */}
      <View
        style={[
          s.row,
          { justifyContent: "space-between", gap: 16, flexWrap: "wrap" },
        ]}
      >
        <View style={[s.row, { gap: 12 }]}>
          <Avatar name={match.driverName} />
          <View style={{ gap: 4 }}>
            <View style={[s.row, { gap: 8, flexWrap: "wrap", alignItems: "center" }]}>
              <Text style={t["title-3"]}>{match.driverName}</Text>
              {trip.driverVerified && <VerifiedBadge />}
              <RatingBadge
                rating={match.driverRating}
                count={match.driverReviewCount}
              />
            </View>
            <Text style={t["caption-5"]}>
              {match.seatsLeft} {match.seatsLeft === 1 ? "seat" : "seats"}{" "}
              available
            </Text>
          </View>
        </View>
        <Text style={[t["caption-5"], { color: c.green }]}>
          {(match.pickupOffsetM / 1000).toFixed(1)} km from your pickup ↗
        </Text>
      </View>

      {/* Amenities & Feature Tags */}
      {(trip.womenOnly ||
        trip.vehicleModel ||
        trip.acAvailable ||
        trip.musicAllowed ||
        trip.noSmoking ||
        trip.petsAllowed ||
        (match.co2SavingsKg !== undefined && match.co2SavingsKg > 0)) && (
        <View style={[s.row, { gap: 6, flexWrap: "wrap" }]}>
          {trip.womenOnly && <WomenOnlyBadge />}
          {trip.vehicleModel && (
            <AmenityChip label={trip.vehicleModel} icon="car" />
          )}
          {trip.acAvailable && <AmenityChip label="AC" icon="snowflake" />}
          {trip.musicAllowed && <AmenityChip label="Music" icon="music" />}
          {trip.noSmoking && (
            <AmenityChip label="No smoking" icon="no-smoking" />
          )}
          {trip.petsAllowed && (
            <AmenityChip label="Pets allowed" icon="paw" />
          )}
          {match.co2SavingsKg !== undefined && match.co2SavingsKg > 0 && (
            <EcoBadge kg={match.co2SavingsKg} />
          )}
        </View>
      )}
    </Pressable>
  );
}
