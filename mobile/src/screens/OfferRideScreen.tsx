import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { Location } from "../types";
import { type as t, shared as s, colors as c, tomorrow } from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Button,
  Stepper,
  Input,
  Icon,
} from "../components/UI";
import LocationPicker from "../components/LocationPicker";
import DateField from "../components/DateField";
import RouteMap from "../components/RouteMap";
export default function OfferRideScreen({ navigation }: any) {
  const wide = useWindowDimensions().width > 1100;
  const [origin, setOrigin] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  const [stops, setStops] = useState<(Location | null)[]>([]);
  const [departure, setDeparture] = useState(tomorrow() + "T08:30");
  const [seats, setSeats] = useState(3);
  const [price, setPrice] = useState("");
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
      });
      setOrigin(null);
      setDestination(null);
      setStops([]);
      setPrice("");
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
      contentContainerStyle={s.page}
    >
      <ScreenHeading
        eyebrow="MAKE ROOM FOR A GOOD JOURNEY"
        title="Your route. A little more company."
        body="Share your spare seats and the cost of getting there."
      />
      <View style={{ flexDirection: wide ? "row" : "column", gap: 24 }}>
        <View
          style={[s.card, { width: wide ? 440 : "100%", gap: 24, zIndex: 2 }]}
        >
          <Text style={t["heading-5"]}>The road ahead</Text>
          <LocationPicker
            label="Leaving from"
            value={origin}
            onChange={setOrigin}
          />
          {stops.map((p, i) => (
            <View key={i} style={{ gap: 8 }}>
              <LocationPicker
                label={`Stop ${i + 1}`}
                value={p}
                onChange={(v) =>
                  setStops(stops.map((x, n) => (i === n ? v : x)))
                }
              />
              <Pressable
                accessibilityRole="button"
                onPress={() => setStops(stops.filter((_, n) => n !== i))}
              >
                <Text style={[t["body-6"], { color: c.red }]}>Remove stop</Text>
              </Pressable>
            </View>
          ))}
          {stops.length < 3 && (
            <Pressable
              accessibilityRole="button"
              onPress={() => setStops([...stops, null])}
              style={[s.row, { gap: 8 }]}
            >
              <Icon name="plus" color={c.green} size={16} />
              <Text style={[t["body-6"], { color: c.green }]}>
                Add a stop along the way
              </Text>
            </Pressable>
          )}
          <LocationPicker
            label="Going to"
            value={destination}
            onChange={setDestination}
          />
          <DateField
            value={departure}
            onChange={setDeparture}
            time
            label="Departure date & time"
          />
          <View style={[s.row, { justifyContent: "space-between" }]}>
            <Text style={s.label}>Available seats</Text>
            <Stepper value={seats} onChange={setSeats} />
          </View>
          <Input
            label="Full route fare per seat (₹)"
            value={price}
            onChangeText={setPrice}
            placeholder="e.g. 780"
            keyboardType="decimal-pad"
          />
          <Text style={t["caption-5"]}>
            Riders pay a share of this fare based on how far they travel. No
            payments are collected in the app.
          </Text>
          <ErrorBox message={error} />
          <Button onPress={() => void submit()} loading={busy} icon="arrow">
            Publish my ride
          </Button>
        </View>
        <View style={{ flex: 1, gap: 16 }}>
          <View style={{ height: wide ? 560 : 360 }}>
            <RouteMap points={points} pickup={origin} dropoff={destination} />
          </View>
          <Text style={t["caption-5"]}>
            Route preview connects your points with straight segments. Add stops
            to make your intended route more accurate.
          </Text>
          <View style={[s.card, { backgroundColor: c.pale, gap: 8 }]}>
            <Text style={[t["heading-6"], { color: c.green }]}>
              A good ride starts with a clear route.
            </Text>
            <Text style={t["body-6"]}>
              Riders can join anywhere within 3 km of your route, travelling in
              your direction. You decide which requests to accept.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
