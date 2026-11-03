import React from "react";
import { View, Text } from "react-native";
import { Booking, Trip } from "../types";
import {
  type as t,
  shared as s,
  colors as c,
  money,
  dateLabel,
  timeLabel,
} from "../theme";
import { Avatar, StatusBadge, Button, Icon } from "./UI";
export default function BookingCard({
  booking: b,
  trip,
  driver = false,
  busy = false,
  onAccept,
  onReject,
  onCancel,
}: {
  booking: Booking;
  trip?: Trip;
  driver?: boolean;
  busy?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
  onCancel?: () => void;
}) {
  return (
    <View style={[s.card, { gap: 24 }]}>
      <View style={[s.row, { gap: 12, justifyContent: "space-between" }]}>
        <View style={[s.row, { gap: 12, flex: 1 }]}>
          <Avatar name={driver ? b.riderName : trip?.driverName || "Driver"} />
          <View style={{ flex: 1 }}>
            <Text style={t["title-3"]}>
              {driver ? b.riderName : trip?.driverName}
            </Text>
            <Text style={t["caption-5"]}>
              {driver ? "Your passenger" : "Your driver"}
            </Text>
          </View>
        </View>
        <StatusBadge status={b.status} />
      </View>
      <View style={[s.row, { gap: 12 }]}>
        <Icon name="route" color={c.green} />
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={t["title-3"]}>{b.pickupLabel || "Pickup pin"}</Text>
          <Text style={[t["title-3"], { color: c.muted }]}>
            ↓ {b.dropoffLabel || "Dropoff pin"}
          </Text>
        </View>
      </View>
      {trip && (
        <Text style={t["body-6"]}>
          {dateLabel(trip.departureTime)} · {timeLabel(trip.departureTime)}
        </Text>
      )}
      <View style={[s.row, { justifyContent: "space-between" }]}>
        <Text style={[t["body-6"], { flex: 1 }]}>
          {b.seats} {b.seats === 1 ? "seat" : "seats"} · {money(b.fare)} per
          seat
        </Text>
        <Text style={[t["heading-5"], { color: c.green }]}>
          {money(b.fare * b.seats)}
        </Text>
      </View>
      {driver && b.status === "PENDING" && (
        <View style={[s.row, { gap: 12 }]}>
          <Button onPress={onAccept!} loading={busy} style={{ flex: 1 }}>
            Accept request
          </Button>
          <Button
            secondary
            onPress={onReject!}
            disabled={busy}
            style={{ flex: 1 }}
          >
            Decline
          </Button>
        </View>
      )}
      {onCancel && (b.status === "PENDING" || b.status === "ACCEPTED") && (
        <Button secondary disabled={busy} onPress={onCancel}>
          Cancel request
        </Button>
      )}
    </View>
  );
}
