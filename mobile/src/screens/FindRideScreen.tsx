import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  useWindowDimensions,
} from "react-native";
import {
  colors as c,
  type as t,
  shared as s,
  tomorrow,
  localDate,
} from "../theme";
import { Button, Icon, Stepper, ErrorBox } from "../components/UI";
import LocationPicker, { places } from "../components/LocationPicker";
import DateField from "../components/DateField";
import RouteMap from "../components/RouteMap";
import { Location } from "../types";
export default function FindRideScreen({ navigation }: any) {
  const wide = useWindowDimensions().width > 1120;
  const mobile = useWindowDimensions().width < 650;
  const [pickup, setPickup] = useState<Location | null>(null);
  const [dropoff, setDropoff] = useState<Location | null>(null);
  const [date, setDate] = useState(tomorrow());
  const [seats, setSeats] = useState(1);
  const [error, setError] = useState("");
  const search = () => {
    if (!pickup || !dropoff || !date) {
      setError("Choose a pickup, dropoff and departure date.");
      return;
    }
    if (date < localDate(new Date())) {
      setError("Choose today or a future date.");
      return;
    }
    setError("");
    navigation.navigate("Results", {
      search: { pickup, dropoff, date, seats },
    });
  };
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[s.page, { padding: mobile ? 24 : 40, gap: 32 }]}
    >
      <View
        style={[
          s.row,
          {
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 16,
          },
        ]}
      >
        <View style={{ gap: 8, flex: 1 }}>
          <Text style={mobile ? t["heading-3"] : t["heading-2"]}>
            Find a ride
          </Text>
          <Text style={[t["body-3"], { color: c.muted }]}>
            Choose your pickup, destination and departure date.
          </Text>
        </View>
      </View>
      <View
        style={{
          flexDirection: wide ? "row" : "column",
          gap: 24,
          alignItems: "stretch",
        }}
      >
        <View
          style={[
            s.card,
            { width: wide ? 400 : "100%", gap: 16, zIndex: 5, padding: 24 },
          ]}
        >
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <Text style={t["heading-5"]}>Route details</Text>
            <Icon name="route" color={c.green} />
          </View>
          <View style={{ gap: 12, zIndex: 5 }}>
            <LocationPicker
              label="Leaving from"
              value={pickup}
              onChange={setPickup}
            />
            <View style={{ alignItems: "flex-end", height: 0, zIndex: 25 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Swap pickup and dropoff"
                onPress={() => {
                  setPickup(dropoff);
                  setDropoff(pickup);
                }}
                style={{
                  position: "absolute",
                  top: -12,
                  right: 16,
                  width: 32,
                  height: 32,
                  borderRadius: 99,
                  backgroundColor: c.bg,
                  borderColor: c.line,
                  borderWidth: 1,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={[t["title-3"], { color: c.green }]}>⇅</Text>
              </Pressable>
            </View>
            <LocationPicker
              label="Going to"
              value={dropoff}
              onChange={setDropoff}
            />
          </View>
          <DateField value={date} onChange={setDate} />
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <View style={{ gap: 4 }}>
              <Text style={s.label}>Seats</Text>
            </View>
            <Stepper value={seats} onChange={setSeats} />
          </View>
          <ErrorBox message={error} />
          <Button onPress={search} icon="search">
            Find my ride
          </Button>
          <View style={[s.row, { gap: 8, justifyContent: "center" }]}>
            <Icon name="check" size={14} color={c.green} />
            <Text style={t["caption-5"]}>
              Fare is based on the distance you travel.
            </Text>
          </View>
        </View>
        <View style={{ flex: 1, minHeight: wide ? 550 : 360 }}>
          <RouteMap pickup={pickup} dropoff={dropoff} hero />
        </View>
      </View>
      <View style={{ gap: 16 }}>
        <View style={[s.row, { justifyContent: "space-between" }]}>
          <Text style={t["heading-5"]}>Suggested routes</Text>
          {!mobile && <Text style={t["caption-5"]}>PUNJAB & BEYOND</Text>}
        </View>
        <View style={{ flexDirection: mobile ? "column" : "row", gap: 16 }}>
          {[
            {
              a: 0,
              b: 4,
              km: "Via Rajpura & Panipat",
            },
            { a: 1, b: 5, km: "Via Zirakpur" },
            { a: 1, b: 3, km: "Via Ambala & Karnal" },
          ].map((r, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              onPress={() => {
                setPickup(places[r.a]);
                setDropoff(places[r.b]);
                setError("");
              }}
              style={({
                hovered,
                pressed,
              }: {
                hovered?: boolean;
                pressed: boolean;
              }) => [
                s.card,
                {
                  flex: 1,
                  padding: 24,
                  gap: 16,
                  backgroundColor: hovered ? c.pale : c.surface,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              <Text style={t["heading-6"]}>
                {places[r.a].label.split(",")[0]}{" "}
                <Text style={{ color: c.muted }}>→</Text>{" "}
                {places[r.b].label.split(",")[0]}
              </Text>
              <Text style={t["body-6"]}>{r.km}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
