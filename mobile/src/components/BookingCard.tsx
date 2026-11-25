import React from "react";
import { View, Text, Platform } from "react-native";
import { Booking, Trip } from "../types";
import {
  type as t,
  shared as s,
  colors as c,
  money,
  dateLabel,
  timeLabel,
  shadows,
} from "../theme";
import { Avatar, StatusBadge, Button, Icon, VerifiedBadge } from "./UI";

export default function BookingCard({
  booking: b,
  trip,
  driver = false,
  busy = false,
  onAccept,
  onReject,
  onCancel,
  onSos,
  onReview,
  onShare,
}: {
  booking: Booking;
  trip?: Trip;
  driver?: boolean;
  busy?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
  onCancel?: () => void;
  onSos?: () => void;
  onReview?: () => void;
  onShare?: () => void;
}) {
  return (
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
        Platform.OS === "web"
          ? ({
              transition: "all 0.18s cubic-bezier(0.16, 1, 0.3, 1)",
            } as any)
          : {},
      ]}
    >
      {/* Header: User Profile & Status */}
      <View style={[s.row, { gap: 12, justifyContent: "space-between", alignItems: "flex-start" }]}>
        <View style={[s.row, { gap: 12, flex: 1 }]}>
          <Avatar name={driver ? b.riderName : trip?.driverName || "Driver"} size={40} />
          <View style={{ flex: 1, gap: 2 }}>
            <View style={[s.row, { gap: 6, flexWrap: "wrap" }]}>
              <Text style={[t["title-3"], { fontSize: 15, fontWeight: "700" }]}>
                {driver ? b.riderName : trip?.driverName}
              </Text>
              {!driver && trip?.driverVerified && <VerifiedBadge label="Verified" />}
            </View>
            <Text style={[t["caption-5"], { color: c.muted, fontSize: 11 }]}>
              {driver ? "Passenger request" : "Your driver"}
            </Text>
          </View>
        </View>

        <StatusBadge status={b.status} />
      </View>

      {/* Route & Schedule Timeline */}
      <View
        style={{
          backgroundColor: c.bgSubtle,
          borderRadius: 12,
          padding: 14,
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
            <View style={{ width: 1.5, height: 20, backgroundColor: c.line, marginVertical: 2 }} />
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

          <View style={{ flex: 1, justifyContent: "space-between", height: 46 }}>
            <Text numberOfLines={1} style={[t["title-3"], { fontSize: 13, fontWeight: "600" }]}>
              {b.pickupLabel || "Pickup point"}
            </Text>
            <Text numberOfLines={1} style={[t["title-3"], { fontSize: 13, fontWeight: "600", color: c.inkSecondary }]}>
              {b.dropoffLabel || "Dropoff point"}
            </Text>
          </View>
        </View>

        {trip && (
          <View
            style={[
              s.row,
              {
                gap: 6,
                paddingTop: 8,
                borderTopWidth: 1,
                borderTopColor: c.lineLight,
              },
            ]}
          >
            <Icon name="calendar" size={13} color={c.muted} />
            <Text style={[t["caption-5"], { color: c.muted, fontWeight: "500", fontSize: 12 }]}>
              Departure: {dateLabel(trip.departureTime)} · {timeLabel(trip.departureTime)}
            </Text>
          </View>
        )}
      </View>

      {/* Fare & Seats Summary */}
      <View
        style={[
          s.row,
          {
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 4,
          },
        ]}
      >
        <View style={{ gap: 2 }}>
          <Text style={[t["body-6"], { color: c.muted, fontSize: 12 }]}>
            {b.seats} {b.seats === 1 ? "seat" : "seats"} requested
          </Text>
          <Text style={[t["caption-5"], { color: c.muted, fontSize: 11 }]}>
            {money(b.fare)} per seat
          </Text>
        </View>

        <View style={{ alignItems: "flex-end", gap: 2 }}>
          <Text style={[t["heading-5"], { color: c.green, fontWeight: "800", fontSize: 18 }]}>
            {money(b.fare * b.seats)}
          </Text>
          <Text style={[t["caption-5"], { color: c.muted, fontSize: 10 }]}>
            total segment fare
          </Text>
        </View>
      </View>

      {/* Driver Actions: Accept / Decline */}
      {driver && b.status === "PENDING" && (
        <View style={[s.row, { gap: 10, paddingTop: 4 }]}>
          <Button
            onPress={onAccept!}
            loading={busy}
            style={{ flex: 1 }}
            icon="check"
            iconPosition="left"
            size="sm"
          >
            Accept
          </Button>
          <Button
            danger
            secondary
            onPress={onReject!}
            disabled={busy}
            style={{ flex: 1 }}
            size="sm"
          >
            Decline
          </Button>
        </View>
      )}

      {/* Rider Actions: Cancel / SOS */}
      {onCancel && (b.status === "PENDING" || b.status === "ACCEPTED") && (
        <View style={[s.row, { gap: 10, paddingTop: 4 }]}>
          <Button
            secondary
            disabled={busy}
            onPress={onCancel}
            style={{ flex: 1 }}
            size="sm"
          >
            Cancel request
          </Button>
          {onSos && b.status === "ACCEPTED" && (
            <Button
              danger
              disabled={busy}
              onPress={onSos}
              style={{ flex: 1 }}
              icon="alert"
              iconPosition="left"
              size="sm"
            >
              Emergency SOS
            </Button>
          )}
        </View>
      )}
      {/* Review or Share Actions */}
      {(onReview || onShare) && (
        <View style={[s.row, { gap: 10, paddingTop: 4 }]}>
          {b.status === "COMPLETED" && onReview && (
            <Button
              secondary
              onPress={onReview}
              style={{ flex: 1 }}
              icon="star"
              iconPosition="left"
              size="sm"
            >
              Rate {driver ? "passenger" : "driver"}
            </Button>
          )}
          {onShare && (
            <Button
              secondary
              onPress={onShare}
              style={{ flex: b.status === "COMPLETED" && onReview ? 1 : undefined }}
              icon="share"
              iconPosition="left"
              size="sm"
            >
              Share
            </Button>
          )}
        </View>
      )}
    </View>
  );
}
