import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  ScrollView,
  Linking,
  Share,
  Platform,
} from "react-native";
import * as ExpoLocation from "expo-location";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { Booking, SosDispatchView, Trip } from "../types";
import { colors as c, type as t, shared as s } from "../theme";
import { Button, ErrorBox, Input } from "./UI";

const DEFAULT_HELPLINES = [
  { label: "National Emergency", number: "112" },
  { label: "Police", number: "100" },
  { label: "Women Helpline", number: "1091" },
  { label: "Ambulance", number: "108" },
];

export default function SosModal({
  visible,
  booking,
  trip,
  onClose,
  onResolved,
}: {
  visible: boolean;
  booking?: Booking | null;
  trip?: Trip | null;
  onClose: () => void;
  onResolved?: () => void;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [dispatch, setDispatch] = useState<SosDispatchView | null>(null);

  const close = () => {
    setNote("");
    setError("");
    setDispatch(null);
    setBusy(false);
    onClose();
  };

  const dial = (num: string) => {
    void Linking.openURL(`tel:${num}`);
  };

  const getCoords = async (): Promise<{ lat?: number; lng?: number }> => {
    if (Platform.OS === "web") {
      return booking
        ? { lat: booking.pickupLat, lng: booking.pickupLng }
        : {};
    }
    try {
      const perm = await ExpoLocation.requestForegroundPermissionsAsync();
      if (perm.status === "granted") {
        const pos = await ExpoLocation.getCurrentPositionAsync({
          accuracy: ExpoLocation.Accuracy.Balanced,
        });
        return { lat: pos.coords.latitude, lng: pos.coords.longitude };
      }
    } catch {
      // Fallback to booking coordinates if GPS is unavailable.
    }
    return booking ? { lat: booking.pickupLat, lng: booking.pickupLng } : {};
  };

  const trigger = async () => {
    setBusy(true);
    setError("");
    try {
      const coords = await getCoords();
      const res = await api.triggerSos({
        bookingId: booking?.id,
        tripId: trip?.id ?? booking?.tripId,
        lat: coords.lat,
        lng: coords.lng,
        note: note.trim() || undefined,
      });
      setDispatch(res);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const resolve = async () => {
    if (!dispatch) return;
    setBusy(true);
    setError("");
    try {
      await api.resolveSos(dispatch.alert.id);
      onResolved?.();
      close();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const shareDetails = async () => {
    if (!dispatch) return;
    const { alert, driverName, routeLabel } = dispatch;
    const mapLink =
      alert.lat != null && alert.lng != null
        ? `https://maps.google.com/?q=${alert.lat},${alert.lng}`
        : "Location unavailable";
    const lines = [
      "SOS EMERGENCY ALERT (Blah Blah)",
      routeLabel ? `Ride: ${routeLabel}` : null,
      driverName ? `Driver: ${driverName}` : null,
      `Location: ${mapLink}`,
      alert.note ? `Note: ${alert.note}` : null,
    ].filter(Boolean);
    try {
      await Share.share({ message: lines.join("\n") });
    } catch {
      // Ignore user-cancelled share sheets.
    }
  };

  const helplines = dispatch?.helplines ?? DEFAULT_HELPLINES;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(15, 23, 42, 0.55)",
          justifyContent: "center",
          padding: 20,
        }}
      >
        <View
          style={[
            s.card,
            {
              maxWidth: 480,
              width: "100%",
              alignSelf: "center",
              maxHeight: "90%",
              gap: 16,
              borderRadius: 20,
              padding: 24,
            },
          ]}
        >
          <ScrollView contentContainerStyle={{ gap: 16 }}>
            {!dispatch ? (
              <>
                <Text style={[t["heading-5"], { color: c.red }]}>
                  Emergency SOS
                </Text>
                <Text style={t["body-6"]}>
                  Send an immediate SOS alert with your current location and
                  ride details to your saved emergency contacts.
                </Text>
                {trip && (
                  <View
                    style={{
                      backgroundColor: c.bg,
                      padding: 12,
                      borderRadius: 12,
                      gap: 4,
                    }}
                  >
                    <Text style={t["caption-3"]}>ACTIVE RIDE</Text>
                    <Text style={t["title-3"]}>
                      {trip.originLabel} → {trip.destLabel}
                    </Text>
                    <Text style={t["body-6"]}>Driver: {trip.driverName}</Text>
                  </View>
                )}
                <Input
                  label="Optional note"
                  placeholder="e.g. Unexpected route change, need help"
                  value={note}
                  onChangeText={setNote}
                />
                <ErrorBox message={error} />
                <View style={[s.row, { gap: 12 }]}>
                  <Button
                    secondary
                    disabled={busy}
                    onPress={close}
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </Button>
                  <Button
                    danger
                    loading={busy}
                    onPress={() => void trigger()}
                    style={{ flex: 1 }}
                  >
                    Send SOS Alert
                  </Button>
                </View>
                <View style={{ gap: 8, paddingTop: 4 }}>
                  <Text style={t["caption-3"]}>QUICK DIAL (INDIA)</Text>
                  <View style={[s.row, { gap: 8, flexWrap: "wrap" }]}>
                    {helplines.map((h) => (
                      <Button
                        key={h.number}
                        secondary
                        onPress={() => dial(h.number)}
                      >
                        {h.label} ({h.number})
                      </Button>
                    ))}
                  </View>
                </View>
              </>
            ) : (
              <>
                <Text style={[t["heading-5"], { color: c.red }]}>
                  SOS Alert Active (#{dispatch.alert.id})
                </Text>
                <Text style={t["body-6"]}>{dispatch.message}</Text>
                {dispatch.alert.lat != null && dispatch.alert.lng != null && (
                  <Text style={t["caption-5"]}>
                    Captured coordinates: {dispatch.alert.lat.toFixed(5)},{" "}
                    {dispatch.alert.lng.toFixed(5)}
                  </Text>
                )}
                {dispatch.contactsNotified.length > 0 && (
                  <View style={{ gap: 8 }}>
                    <Text style={t["caption-3"]}>CONTACTS ALERTED (DEMO)</Text>
                    {dispatch.contactsNotified.map((ec) => (
                      <View
                        key={ec.id}
                        style={[
                          s.row,
                          {
                            justifyContent: "space-between",
                            backgroundColor: c.bg,
                            padding: 10,
                            borderRadius: 10,
                          },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={t["title-3"]}>{ec.name}</Text>
                          <Text style={t["caption-5"]}>
                            {ec.phone}
                            {ec.relation ? ` · ${ec.relation}` : ""}
                          </Text>
                        </View>
                        <Button secondary onPress={() => dial(ec.phone)}>
                          Call
                        </Button>
                      </View>
                    ))}
                  </View>
                )}
                <View style={{ gap: 8 }}>
                  <Text style={t["caption-3"]}>EMERGENCY HELPLINES</Text>
                  <View style={[s.row, { gap: 8, flexWrap: "wrap" }]}>
                    {helplines.map((h) => (
                      <Button
                        key={h.number}
                        secondary
                        onPress={() => dial(h.number)}
                      >
                        Call {h.number} ({h.label})
                      </Button>
                    ))}
                  </View>
                </View>
                <ErrorBox message={error} />
                <Button secondary onPress={() => void shareDetails()}>
                  Share Live Location & Ride Info
                </Button>
                <View style={[s.row, { gap: 12 }]}>
                  <Button
                    secondary
                    disabled={busy}
                    onPress={close}
                    style={{ flex: 1 }}
                  >
                    Close
                  </Button>
                  <Button
                    loading={busy}
                    onPress={() => void resolve()}
                    style={{ flex: 1 }}
                  >
                    I’m Safe (Resolve)
                  </Button>
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
