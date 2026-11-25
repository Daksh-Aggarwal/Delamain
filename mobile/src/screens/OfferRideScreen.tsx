import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { Location, LuggageCapacity } from "../types";
import {
  type as t,
  shared as s,
  colors as c,
  tomorrow,
  useResponsive,
  shadows,
} from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Button,
  Stepper,
  Input,
  Icon,
  FadeInView,
} from "../components/UI";
import { useAuth } from "../auth/AuthContext";
import LocationPicker from "../components/LocationPicker";
import DateField from "../components/DateField";
import RouteMap from "../components/RouteMap";

export default function OfferRideScreen({ navigation }: any) {
  const { user } = useAuth();
  const { isDesktop, isMobile, contentPadding } = useResponsive();
  const [origin, setOrigin] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  const [stops, setStops] = useState<(Location | null)[]>([]);
  const [departure, setDeparture] = useState(tomorrow() + "T08:30");
  const [seats, setSeats] = useState(3);
  const [price, setPrice] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [luggageCapacity, setLuggageCapacity] =
    useState<LuggageCapacity>("SMALL");
  const [acAvailable, setAcAvailable] = useState(true);
  const [musicAllowed, setMusicAllowed] = useState(true);
  const [noSmoking, setNoSmoking] = useState(true);
  const [petsAllowed, setPetsAllowed] = useState(false);
  const [womenOnly, setWomenOnly] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const points = [origin, ...stops, destination].filter(Boolean) as Location[];

  const submit = async () => {
    if (
      !origin ||
      !destination ||
      stops.some((p) => !p) ||
      !departure ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0 ||
      new Date(departure) <= new Date()
    ) {
      setError(
        "Choose all route points, a future departure and a fare greater than zero.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api.createTrip({
        originLabel: origin.label,
        destLabel: destination.label,
        departureTime: departure.length === 16 ? departure + ":00" : departure,
        seats,
        totalPrice: Number(price),
        points,
        womenOnly,
        vehicleModel: vehicleModel.trim() || undefined,
        vehicleNumber: vehicleNumber.trim() || undefined,
        luggageCapacity,
        acAvailable,
        musicAllowed,
        noSmoking,
        petsAllowed,
      });
      setOrigin(null);
      setDestination(null);
      setStops([]);
      setPrice("");
      setVehicleModel("");
      setVehicleNumber("");
      navigation.navigate("Trips", {
        screen: "MyTrips",
        params: { created: true },
      });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        s.page,
        {
          padding: contentPadding,
          gap: 16,
        },
      ]}
    >
      <View
        style={[
          s.row,
          {
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          },
        ]}
      >
        <ScreenHeading
          title="Offer a ride"
          body="Publish your route, seats, and preferences."
        />

        {!user?.driverVerified && (
          <Button
            secondary
            size="sm"
            icon="shield"
            iconPosition="left"
            onPress={() => navigation.navigate("Profile")}
          >
            Verify Driver ID
          </Button>
        )}
      </View>

      <FadeInView>
        <View
          style={{
            flexDirection: isDesktop ? "row" : "column",
            gap: 20,
            alignItems: "flex-start",
          }}
        >
          {/* Left Column: Route, Schedule & Fare */}
          <View
            style={[
              s.card,
              shadows.md,
              {
                flex: isDesktop ? 1 : undefined,
                width: "100%",
                gap: 14,
                padding: isMobile ? 16 : 20,
                borderRadius: 16,
                backgroundColor: c.surface,
                zIndex: 10,
              },
            ]}
          >
            <Text style={[t["heading-5"], { fontWeight: "700" }]}>
              Route & schedule
            </Text>

            <LocationPicker
              label="Leaving from"
              value={origin}
              onChange={setOrigin}
              placeholder="e.g. Patiala, Punjab"
            />

            {stops.map((p, i) => (
              <View
                key={i}
                style={{
                  gap: 6,
                  backgroundColor: c.bgSubtle,
                  padding: 10,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: c.lineLight,
                }}
              >
                <LocationPicker
                  label={`Stop ${i + 1}`}
                  value={p}
                  onChange={(v) =>
                    setStops(stops.map((x, n) => (i === n ? v : x)))
                  }
                  placeholder="e.g. Rajpura or Ambala"
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setStops(stops.filter((_, n) => n !== i))}
                  style={[s.row, { gap: 4, alignSelf: "flex-end", padding: 2 }]}
                >
                  <Icon name="close" size={13} color={c.red} />
                  <Text
                    style={[t["caption-5"], { color: c.red, fontWeight: "600" }]}
                  >
                    Remove
                  </Text>
                </Pressable>
              </View>
            ))}

            {stops.length < 3 && (
              <Pressable
                accessibilityRole="button"
                onPress={() => setStops([...stops, null])}
                style={({ hovered }: any) => [
                  s.row,
                  {
                    gap: 6,
                    paddingVertical: 4,
                    paddingHorizontal: 8,
                    borderRadius: 6,
                    backgroundColor: hovered ? c.pale : "transparent",
                    alignSelf: "flex-start",
                  },
                  Platform.OS === "web" ? ({ cursor: "pointer" } as any) : {},
                ]}
              >
                <Icon name="plus" color={c.green} size={15} />
                <Text
                  style={[t["body-6"], { color: c.green, fontWeight: "600" }]}
                >
                  Add stop ({3 - stops.length} left)
                </Text>
              </Pressable>
            )}

            <LocationPicker
              label="Going to"
              value={destination}
              onChange={setDestination}
              placeholder="e.g. Connaught Place, Delhi"
            />

            <DateField
              value={departure}
              onChange={setDeparture}
              time
              label="Departure date & time"
            />

            <View
              style={{
                flexDirection: isMobile ? "column" : "row",
                gap: 12,
                alignItems: isMobile ? "stretch" : "flex-end",
              }}
            >
              <View style={{ flex: 1 }}>
                <Input
                  label="Full route fare per seat (₹)"
                  value={price}
                  onChangeText={setPrice}
                  placeholder="e.g. 650"
                  keyboardType="decimal-pad"
                  icon="ticket"
                />
              </View>

              <View
                style={[
                  s.row,
                  {
                    justifyContent: "space-between",
                    backgroundColor: c.bgSubtle,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: c.lineLight,
                    minHeight: 46,
                    gap: 12,
                  },
                ]}
              >
                <Text style={[t["title-3"], { fontSize: 13 }]}>Seats</Text>
                <Stepper value={seats} onChange={setSeats} max={6} />
              </View>
            </View>

            <ErrorBox message={error} />

            <Button
              onPress={() => void submit()}
              loading={busy}
              icon="arrow"
              size="lg"
            >
              Publish ride
            </Button>
          </View>

          {/* Right Column: Map Preview + Vehicle & Preferences */}
          <View
            style={{
              flex: isDesktop ? 1 : undefined,
              width: "100%",
              gap: 16,
            }}
          >
            <View
              style={[
                s.card,
                shadows.sm,
                {
                  height: isDesktop ? 260 : 220,
                  padding: 0,
                  overflow: "hidden",
                  borderRadius: 16,
                  backgroundColor: c.surface,
                },
              ]}
            >
              <RouteMap points={points} pickup={origin} dropoff={destination} />
            </View>

            <View
              style={[
                s.card,
                shadows.sm,
                {
                  gap: 14,
                  padding: isMobile ? 16 : 20,
                  borderRadius: 16,
                  backgroundColor: c.surface,
                },
              ]}
            >
              <Text style={[t["heading-5"], { fontWeight: "700" }]}>
                Vehicle & preferences
              </Text>

              <View
                style={{
                  flexDirection: isMobile ? "column" : "row",
                  gap: 12,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Input
                    label="Car model"
                    value={vehicleModel}
                    onChangeText={setVehicleModel}
                    placeholder="e.g. Honda City (White)"
                    icon="car"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Input
                    label="License plate"
                    value={vehicleNumber}
                    onChangeText={setVehicleNumber}
                    placeholder="e.g. PB 11 AB 1234"
                  />
                </View>
              </View>

              {/* Luggage capacity */}
              <View style={{ gap: 6 }}>
                <Text style={s.label}>Luggage capacity</Text>
                <View style={[s.row, { gap: 8 }]}>
                  {[
                    { key: "NO_LUGGAGE", label: "None" },
                    { key: "SMALL", label: "Small bag" },
                    { key: "LARGE", label: "Large suitcase" },
                  ].map((item) => {
                    const sel = luggageCapacity === item.key;
                    return (
                      <Pressable
                        key={item.key}
                        onPress={() =>
                          setLuggageCapacity(item.key as LuggageCapacity)
                        }
                        style={[
                          s.row,
                          {
                            flex: 1,
                            paddingVertical: 8,
                            paddingHorizontal: 8,
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: sel ? c.green : c.line,
                            backgroundColor: sel ? c.pale : c.bgSubtle,
                            justifyContent: "center",
                            gap: 6,
                          },
                        ]}
                      >
                        <Icon
                          name="luggage"
                          size={14}
                          color={sel ? c.green : c.muted}
                        />
                        <Text
                          style={[
                            t["caption-5"],
                            {
                              color: sel ? c.green : c.ink,
                              fontWeight: sel ? "700" : "500",
                              fontSize: 12,
                            },
                          ]}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Ride Amenities */}
              <View style={{ gap: 6 }}>
                <Text style={s.label}>Amenities</Text>
                <View style={[s.row, { gap: 8, flexWrap: "wrap" }]}>
                  {[
                    {
                      label: "AC",
                      icon: "snowflake",
                      state: acAvailable,
                      set: setAcAvailable,
                    },
                    {
                      label: "Music",
                      icon: "music",
                      state: musicAllowed,
                      set: setMusicAllowed,
                    },
                    {
                      label: "No smoking",
                      icon: "no-smoking",
                      state: noSmoking,
                      set: setNoSmoking,
                    },
                    {
                      label: "Pets allowed",
                      icon: "paw",
                      state: petsAllowed,
                      set: setPetsAllowed,
                    },
                  ].map((chip) => (
                    <Pressable
                      key={chip.label}
                      onPress={() => chip.set(!chip.state)}
                      style={[
                        s.row,
                        {
                          paddingVertical: 6,
                          paddingHorizontal: 10,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: chip.state ? c.green : c.line,
                          backgroundColor: chip.state ? c.pale : c.surface,
                          gap: 6,
                        },
                      ]}
                    >
                      <Icon
                        name={chip.icon}
                        size={14}
                        color={chip.state ? c.green : c.muted}
                      />
                      <Text
                        style={[
                          t["caption-5"],
                          {
                            color: chip.state ? c.green : c.muted,
                            fontWeight: chip.state ? "700" : "500",
                          },
                        ]}
                      >
                        {chip.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Women-Only Ride Toggle */}
              <Pressable
                onPress={() => setWomenOnly(!womenOnly)}
                style={[
                  s.row,
                  {
                    padding: 12,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: womenOnly ? "#F472B6" : c.line,
                    backgroundColor: womenOnly ? "#FDF2F8" : c.bgSubtle,
                    justifyContent: "space-between",
                    gap: 12,
                  },
                ]}
              >
                <View style={[s.row, { flex: 1, gap: 10 }]}>
                  <Icon
                    name="heart"
                    size={18}
                    color={womenOnly ? "#DB2777" : c.muted}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        t["title-3"],
                        {
                          fontSize: 13,
                          color: womenOnly ? "#BE185D" : c.ink,
                          fontWeight: "700",
                        },
                      ]}
                    >
                      Women-only ride
                    </Text>
                    <Text
                      style={[t["caption-5"], { color: c.muted, fontSize: 11 }]}
                    >
                      Only female passengers can book seats
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 6,
                    borderWidth: 1.5,
                    borderColor: womenOnly ? "#BE185D" : c.muted,
                    backgroundColor: womenOnly ? "#BE185D" : "transparent",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {womenOnly && <Icon name="check" size={12} color="#FFFFFF" />}
                </View>
              </Pressable>
            </View>
          </View>
        </View>
      </FadeInView>
    </ScrollView>
  );
}
