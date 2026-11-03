import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  Platform,
} from "react-native";
import * as ExpoLocation from "expo-location";
import { Location } from "../types";
import { colors as c, type as t, shared as s } from "../theme";
import { Icon, Button, ErrorBox } from "./UI";
import RouteMap from "./RouteMap";
export const places: Location[] = [
  { label: "Patiala, Punjab", lat: 30.3398, lng: 76.3869 },
  { label: "Rajpura, Punjab", lat: 30.483, lng: 76.593 },
  { label: "Ambala, Haryana", lat: 30.3782, lng: 76.7767 },
  { label: "Panipat, Haryana", lat: 29.3909, lng: 76.9635 },
  { label: "Delhi", lat: 28.6139, lng: 77.209 },
  { label: "Chandigarh", lat: 30.7333, lng: 76.7794 },
  { label: "Zirakpur, Punjab", lat: 30.6942, lng: 76.8606 },
  { label: "Karnal, Haryana", lat: 29.6857, lng: 76.9905 },
];
let lastRequest = 0;
let queue = Promise.resolve();
const cache = new Map<string, Location[]>();
async function geocode(
  query: string,
  signal: AbortSignal,
): Promise<Location[]> {
  if (cache.has(query)) return cache.get(query)!;
  let release!: () => void;
  const before = queue;
  queue = new Promise<void>((r) => (release = r));
  await before;
  try {
    await new Promise((r) =>
      setTimeout(r, Math.max(0, 1100 - (Date.now() - lastRequest))),
    );
    if (signal.aborted) return [];
    lastRequest = Date.now();
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&countrycodes=in`,
      {
        signal,
        headers:
          Platform.OS === "web"
            ? {}
            : { "User-Agent": "RideAlongStudentProject" },
      },
    );
    if (!res.ok)
      throw new Error(
        "Location search is unavailable. Choose a city below or drop a pin.",
      );
    const data = await res.json();
    const results = data.map((x: any) => ({
      lat: Number(x.lat),
      lng: Number(x.lon),
      label: x.display_name.slice(0, 200),
    }));
    cache.set(query, results);
    return results;
  } finally {
    release();
  }
}
export default function LocationPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Location | null;
  onChange: (p: Location | null) => void;
}) {
  const typing = useRef(false);
  const [query, setQuery] = useState(value?.label || "");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<Location[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [map, setMap] = useState(false);
  const [pin, setPin] = useState<Location | null>(null);
  const [locating, setLocating] = useState(false);
  useEffect(() => {
    if (!typing.current) setQuery(value?.label || "");
    typing.current = false;
  }, [value?.label]);
  useEffect(() => {
    if (!open || query.length < 3 || query === value?.label) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const r = await geocode(query, abort.signal);
        if (!abort.signal.aborted) setResults(r);
      } catch (e) {
        if (!abort.signal.aborted)
          setError(
            e instanceof Error
              ? e.message
              : "Location search failed. Drop a pin instead.",
          );
      } finally {
        if (!abort.signal.aborted) setLoading(false);
      }
    }, 500);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query, open, value?.label]);
  const select = (p: Location) => {
    typing.current = false;
    onChange(p);
    setQuery(p.label);
    setOpen(false);
    setResults([]);
    setError("");
  };
  const nearby = async () => {
    setLocating(true);
    setError("");
    try {
      const permission = await ExpoLocation.requestForegroundPermissionsAsync();
      if (permission.status !== "granted")
        throw new Error(
          "Location permission was denied. Search for a place instead.",
        );
      const p = await ExpoLocation.getCurrentPositionAsync({
        accuracy: ExpoLocation.Accuracy.Balanced,
      });
      select({
        lat: p.coords.latitude,
        lng: p.coords.longitude,
        label: "My current location",
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not get your location.");
    } finally {
      setLocating(false);
    }
  };
  const local = places.filter(
    (p) => !query || p.label.toLowerCase().includes(query.toLowerCase()),
  );
  const options = results.length && query.length >= 3 ? results : local;
  return (
    <View style={{ gap: 8, zIndex: open ? 20 : 1 }}>
      <Text style={s.label}>{label}</Text>
      <View
        style={[
          s.row,
          {
            borderWidth: 1,
            borderColor: open ? c.green : c.line,
            borderRadius: 8,
            backgroundColor: c.surface,
            paddingHorizontal: 12,
            minHeight: 48,
            gap: 12,
          },
        ]}
      >
        <View
          style={{
            width: 12,
            height: 12,
            borderRadius: label.toLowerCase().includes("drop") ? 2 : 9,
            borderWidth: 2,
            borderColor: c.green,
          }}
        />
        <TextInput
          accessibilityLabel={label}
          placeholder="City, neighbourhood or landmark"
          placeholderTextColor={c.muted}
          value={query}
          onChangeText={(v) => {
            typing.current = true;
            setQuery(v);
            setResults([]);
            onChange(null);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          style={[
            t["body-3"],
            {
              flex: 1,
              minWidth: 0,
              paddingVertical: 12,
              outlineStyle: "none",
            } as any,
          ]}
        />
        {open && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close locations"
            onPress={() => setOpen(false)}
          >
            <Icon name="close" size={16} />
          </Pressable>
        )}
      </View>
      {open && (
        <View style={[s.card, { padding: 12, gap: 8, borderRadius: 8 }]}>
          {loading && <Text style={t["body-6"]}>Finding places…</Text>}
          {options.slice(0, 5).map((p, i) => (
            <Pressable
              key={p.label + i}
              accessibilityRole="button"
              onPress={() => select(p)}
              style={({
                hovered,
              }: {
                hovered?: boolean;
                pressed: boolean;
              }) => ({
                padding: 8,
                backgroundColor: hovered ? c.pale : c.surface,
                borderRadius: 4,
              })}
            >
              <Text numberOfLines={2} style={t["body-6"]}>
                {p.label}
              </Text>
            </Pressable>
          ))}
          {!options.length && !loading && (
            <Text style={t["body-6"]}>
              No places found. Try a nearby city or drop a pin.
            </Text>
          )}
          <View style={[s.row, { gap: 16, flexWrap: "wrap", padding: 8 }]}>
            <Pressable accessibilityRole="button" onPress={() => void nearby()}>
              <Text style={[t["body-6"], { color: c.green }]}>
                {locating ? "Locating…" : "↗ Use my location"}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setMap(true);
                setPin(value);
              }}
            >
              <Text style={[t["body-6"], { color: c.green }]}>
                ⊙ Drop a pin
              </Text>
            </Pressable>
          </View>
        </View>
      )}
      <ErrorBox message={error} />
      <Modal
        visible={map}
        transparent
        animationType="fade"
        onRequestClose={() => setMap(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#00000066",
            padding: 24,
            justifyContent: "center",
          }}
        >
          <View
            style={[
              s.card,
              { width: "100%", maxWidth: 700, alignSelf: "center", gap: 16 },
            ]}
          >
            <View style={[s.row, { justifyContent: "space-between" }]}>
              <Text style={t["heading-5"]}>Choose your location</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close map"
                onPress={() => setMap(false)}
              >
                <Icon name="close" />
              </Pressable>
            </View>
            <Text style={t["body-6"]}>Tap the map to place a pin.</Text>
            <View style={{ height: 360 }}>
              <RouteMap pickup={pin} onPick={setPin} />
            </View>
            <Button
              disabled={!pin}
              onPress={() => {
                if (pin) select(pin);
                setMap(false);
              }}
            >
              Use this location
            </Button>
          </View>
        </View>
      </Modal>
    </View>
  );
}
