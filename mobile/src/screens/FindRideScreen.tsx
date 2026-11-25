import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import {
  colors as c,
  type as t,
  shared as s,
  tomorrow,
  localDate,
  useResponsive,
  shadows,
} from "../theme";
import { Button, Icon, Stepper, ErrorBox, FadeInView } from "../components/UI";
import LocationPicker, { places } from "../components/LocationPicker";
import DateField from "../components/DateField";
import RouteMap from "../components/RouteMap";
import { Location } from "../types";

export default function FindRideScreen({ navigation }: any) {
  const { isDesktop, isMobile, contentPadding } = useResponsive();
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
      contentContainerStyle={[
        s.page,
        {
          padding: contentPadding,
          gap: isMobile ? 16 : 20,
        },
      ]}
    >
      <FadeInView>
        <View style={{ gap: 2 }}>
          <Text
            style={[
              isMobile ? t["heading-3"] : t["heading-2"],
              { fontWeight: "800", letterSpacing: -0.8 },
            ]}
          >
            Find a ride
          </Text>
          <Text style={[t["body-6"], { color: c.muted }]}>
            Search routes by pickup, destination, and date.
          </Text>
        </View>
      </FadeInView>

      {/* Main Search & Interactive Map Flow */}
      <View
        style={{
          flexDirection: isDesktop ? "row" : "column",
          gap: 20,
          alignItems: "stretch",
        }}
      >
        {/* Search Panel Card */}
        <View
          style={[
            s.card,
            shadows.md,
            {
              width: isDesktop ? 400 : "100%",
              gap: 14,
              zIndex: 10,
              padding: isMobile ? 16 : 20,
              borderRadius: 16,
            },
          ]}
        >
          {/* Connected Route Inputs */}
          <View style={{ gap: 10, position: "relative" }}>
            <LocationPicker
              label="Leaving from"
              value={pickup}
              onChange={setPickup}
              placeholder="Origin city or landmark"
            />

            {/* Centered Swap Button */}
            <View
              style={{
                position: "absolute",
                right: 10,
                top: 68,
                zIndex: 25,
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Swap pickup and dropoff"
                onPress={() => {
                  setPickup(dropoff);
                  setDropoff(pickup);
                }}
                style={({ pressed, hovered }: any) => [
                  {
                    width: 30,
                    height: 30,
                    borderRadius: 99,
                    backgroundColor: c.surface,
                    borderColor: c.line,
                    borderWidth: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: pressed ? 0.75 : hovered ? 0.9 : 1,
                    transform: [{ scale: pressed ? 0.92 : 1 }],
                    ...shadows.sm,
                  },
                  Platform.OS === "web"
                    ? ({
                        transition: "all 0.15s ease",
                        cursor: "pointer",
                      } as any)
                    : {},
                ]}
              >
                <Icon name="swap" size={15} color={c.green} />
              </Pressable>
            </View>

            <LocationPicker
              label="Going to"
              value={dropoff}
              onChange={setDropoff}
              placeholder="Destination city or landmark"
            />
          </View>

          <DateField value={date} onChange={setDate} />

          <View
            style={[
              s.row,
              {
                justifyContent: "space-between",
                backgroundColor: c.bgSubtle,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: c.lineLight,
              },
            ]}
          >
            <Text style={[t["title-3"], { fontSize: 14 }]}>Seats</Text>
            <Stepper value={seats} onChange={setSeats} />
          </View>

          <ErrorBox message={error} />

          <Button onPress={search} icon="search" size="lg">
            Search rides
          </Button>
        </View>

        {/* Map Preview Container */}
        <View
          style={[
            s.card,
            shadows.sm,
            {
              flex: 1,
              minHeight: isDesktop ? 400 : 240,
              padding: 0,
              overflow: "hidden",
              borderRadius: 16,
              backgroundColor: c.surface,
            },
          ]}
        >
          <RouteMap pickup={pickup} dropoff={dropoff} hero />
        </View>
      </View>

      {/* Suggested Routes Section */}
      <View style={{ gap: 10 }}>
        <Text style={[t["title-3"], { fontWeight: "700", color: c.ink }]}>
          Quick routes
        </Text>

        <View
          style={{
            flexDirection: isMobile ? "column" : "row",
            gap: 12,
          }}
        >
          {[
            { a: 0, b: 4, via: "Via Rajpura & Panipat" },
            { a: 1, b: 5, via: "Via Zirakpur" },
            { a: 1, b: 3, via: "Via Ambala & Karnal" },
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
                  padding: 14,
                  gap: 4,
                  backgroundColor: hovered ? c.pale : c.surface,
                  borderColor: hovered ? c.green : c.line,
                  borderRadius: 12,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                  ...(hovered ? shadows.md : shadows.sm),
                },
                Platform.OS === "web"
                  ? ({
                      transition: "all 0.15s ease",
                      cursor: "pointer",
                    } as any)
                  : {},
              ]}
            >
              <View
                style={[
                  s.row,
                  { justifyContent: "space-between", alignItems: "center" },
                ]}
              >
                <Text
                  style={[
                    t["heading-6"],
                    { fontSize: 15, fontWeight: "700" },
                  ]}
                >
                  {places[r.a].label.split(",")[0]}{" "}
                  <Text style={{ color: c.mutedLight }}>→</Text>{" "}
                  {places[r.b].label.split(",")[0]}
                </Text>
                <Icon name="arrow" size={14} color={c.green} />
              </View>
              <Text style={[t["caption-5"], { color: c.muted, fontSize: 12 }]}>
                {r.via}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
