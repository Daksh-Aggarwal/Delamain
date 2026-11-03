import React, { useRef, useEffect, useMemo } from "react";
import { View } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { Location } from "../types";
import { colors as c } from "../theme";
type Props = {
  points?: { lat: number; lng: number }[];
  pickup?: Location | null;
  dropoff?: Location | null;
  onPick?: (p: Location) => void;
  hero?: boolean;
};
const EMPTY_POINTS: { lat: number; lng: number }[] = [];
export default function RouteMap({
  points = EMPTY_POINTS,
  pickup,
  dropoff,
  onPick,
}: Props) {
  const ref = useRef<MapView>(null);
  const all = useMemo(
    () => [...points, ...([pickup, dropoff].filter(Boolean) as Location[])],
    [points, pickup, dropoff],
  );
  useEffect(() => {
    const timer = setTimeout(
      () =>
        all.length &&
        ref.current?.fitToCoordinates(
          all.map((p) => ({ latitude: p.lat, longitude: p.lng })),
          {
            edgePadding: { top: 64, left: 48, bottom: 64, right: 48 },
            animated: false,
          },
        ),
      200,
    );
    return () => clearTimeout(timer);
  }, [all]);
  return (
    <View
      style={{ flex: 1, minHeight: 320, overflow: "hidden", borderRadius: 16 }}
    >
      <MapView
        ref={ref}
        style={{ flex: 1 }}
        initialRegion={{
          latitude: 30.15,
          longitude: 76.7,
          latitudeDelta: 2,
          longitudeDelta: 2,
        }}
        onPress={(e) =>
          onPick?.({
            lat: e.nativeEvent.coordinate.latitude,
            lng: e.nativeEvent.coordinate.longitude,
            label: "Dropped pin",
          })
        }
      >
        <Polyline
          coordinates={points.map((p) => ({
            latitude: p.lat,
            longitude: p.lng,
          }))}
          strokeColor={c.green}
          strokeWidth={4}
        />
        {pickup && (
          <Marker
            coordinate={{ latitude: pickup.lat, longitude: pickup.lng }}
            title={pickup.label}
            pinColor={c.green}
          />
        )}
        {dropoff && (
          <Marker
            coordinate={{ latitude: dropoff.lat, longitude: dropoff.lng }}
            title={dropoff.label}
            pinColor="#677E50"
          />
        )}
      </MapView>
    </View>
  );
}
