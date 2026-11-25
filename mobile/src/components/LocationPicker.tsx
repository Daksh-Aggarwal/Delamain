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
import { colors as c, type as t, shared as s, shadows } from "../theme";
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
            : { "User-Agent": "BlahBlahStudentProject" },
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
  placeholder = "City, neighbourhood or landmark",
}: {
  label: string;
  value: Location | null;
  onChange: (p: Location | null) => void;
  placeholder?: string;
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
  const isDropoff = label.toLowerCase().includes("going") || label.toLowerCase().includes("drop");

  return (
    <View style={{ gap: 6, zIndex: open ? 20 : 1 }}>
      <Text style={s.label}>{label}</Text>
      <View
        style={[
          s.row,
          {
            borderWidth: open ? 1.5 : 1,
            borderColor: open ? c.green : c.line,
            borderRadius: 10,
            backgroundColor: c.surface,
            paddingHorizontal: 12,
            minHeight: 46,
            gap: 10,
            ...shadows.sm,
          },
        ]}
      >
        <View
          style={{
            width: 14,
            height: 14,
            borderRadius: isDropoff ? 3 : 99,
            borderWidth: 2.5,
            borderColor: isDropoff ? c.amber : c.green,
            backgroundColor: isDropoff ? "#FEF3C7" : "#DCFCE7",
          }}
        />

        <TextInput
          accessibilityLabel={label}
          placeholder={placeholder}
          placeholderTextColor={c.mutedLight}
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
              paddingVertical: 10,
              color: c.ink,
              outlineStyle: "none",
            } as any,
          ]}
        />

        {query.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear location"
            onPress={() => {
              typing.current = false;
              setQuery("");
              onChange(null);
              setResults([]);
            }}
            style={{ padding: 4 }}
          >
            <Icon name="close" size={14} color={c.muted} />
          </Pressable>
        )}
      </View>

      {open && (
        <View
          style={[
            s.card,
            shadows.lg,
            {
              padding: 12,
              gap: 6,
              borderRadius: 14,
              backgroundColor: c.surface,
              borderColor: c.line,
              marginTop: 4,
            },
          ]}
        >
          {loading && (
            <View style={[s.row, { gap: 8, padding: 8 }]}>
              <Icon name="clock" size={14} color={c.muted} />
              <Text style={[t["body-6"], { color: c.muted }]}>
                Searching locations…
              </Text>
            </View>
          )}

          {options.slice(0, 5).map((p, i) => (
            <Pressable
              key={p.label + i}
              accessibilityRole="button"
              onPress={() => select(p)}
              style={({ hovered }: any) => [
                s.row,
                {
                  padding: 10,
                  backgroundColor: hovered ? c.pale : "transparent",
                  borderRadius: 8,
                  gap: 10,
                },
                Platform.OS === "web" ? ({ cursor: "pointer" } as any) : {},
              ]}
            >
              <Icon name="map-pin" size={16} color={c.green} />
              <Text numberOfLines={2} style={[t["body-3"], { flex: 1, fontSize: 14 }]}>
                {p.label}
              </Text>
            </Pressable>
          ))}

          {!options.length && !loading && (
            <Text style={[t["body-6"], { padding: 8, color: c.muted }]}>
              No places found. Try a nearby city or drop a pin.
            </Text>
          )}

          <View
            style={[
              s.row,
              {
                gap: 12,
                flexWrap: "wrap",
                paddingTop: 8,
                marginTop: 4,
                borderTopWidth: 1,
                borderTopColor: c.lineLight,
              },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              onPress={() => void nearby()}
              style={({ hovered }: any) => [
                s.row,
                {
                  gap: 6,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 8,
                  backgroundColor: hovered ? c.pale : c.bgSubtle,
                },
              ]}
            >
              <Icon name="route" size={14} color={c.green} />
              <Text style={[t["body-6"], { color: c.green, fontWeight: "600" }]}>
                {locating ? "Locating…" : "Use current location"}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setMap(true);
                setPin(value);
              }}
              style={({ hovered }: any) => [
                s.row,
                {
                  gap: 6,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 8,
                  backgroundColor: hovered ? c.pale : c.bgSubtle,
                },
              ]}
            >
              <Icon name="map-pin" size={14} color={c.green} />
              <Text style={[t["body-6"], { color: c.green, fontWeight: "600" }]}>
                Drop a pin
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => setOpen(false)}
              style={{ marginLeft: "auto", padding: 6 }}
            >
              <Text style={[t["caption-5"], { color: c.muted }]}>Done</Text>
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
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            padding: 24,
            justifyContent: "center",
          }}
        >
          <View
            style={[
              s.card,
              shadows.lg,
              {
                width: "100%",
                maxWidth: 720,
                alignSelf: "center",
                gap: 16,
                borderRadius: 20,
                padding: 24,
              },
            ]}
          >
            <View style={[s.row, { justifyContent: "space-between" }]}>
              <View style={{ gap: 4 }}>
                <Text style={[t["heading-5"], { fontWeight: "700" }]}>
                  Choose location on map
                </Text>
                <Text style={t["body-6"]}>Tap anywhere to drop a pin.</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close map"
                onPress={() => setMap(false)}
                style={{ padding: 6 }}
              >
                <Icon name="close" size={20} color={c.ink} />
              </Pressable>
            </View>

            <View style={{ height: 380, borderRadius: 12, overflow: "hidden" }}>
              <RouteMap pickup={pin} onPick={setPin} />
            </View>

            <View style={[s.row, { gap: 12, justifyContent: "flex-end" }]}>
              <Button secondary onPress={() => setMap(false)}>
                Cancel
              </Button>
              <Button
                disabled={!pin}
                onPress={() => {
                  if (pin) select(pin);
                  setMap(false);
                }}
              >
                Use this pin
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
