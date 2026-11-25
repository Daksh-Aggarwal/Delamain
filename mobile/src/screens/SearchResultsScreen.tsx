import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { TripMatch, Search } from "../types";
import {
  type as t,
  shared as s,
  colors as c,
  short,
  dateLabel,
  useResponsive,
  shadows,
} from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Empty,
  Loading,
  Button,
  Icon,
  FadeInView,
} from "../components/UI";
import TripCard from "../components/TripCard";

export default function SearchResultsScreen({ navigation, route }: any) {
  const search: Search = route.params.search;
  const { contentPadding, isMobile } = useResponsive();
  const [results, setResults] = useState<TripMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setResults(await api.search(search));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  return (
    <ScrollView
      contentContainerStyle={[
        s.page,
        {
          maxWidth: 960,
          padding: contentPadding,
          gap: isMobile ? 16 : 24,
        },
      ]}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={() => void load()} />
      }
    >
      <ScreenHeading
        title={`${short(search.pickup.label)} → ${short(search.dropoff.label)}`}
        body={`${dateLabel(search.date + "T12:00:00")} · ${search.seats} ${search.seats === 1 ? "seat" : "seats"}`}
        back={() => navigation.goBack()}
      />

      {/* Filter / Search Summary Pill */}
      <View
        style={[
          s.card,
          s.row,
          shadows.sm,
          {
            justifyContent: "space-between",
            padding: 14,
            borderRadius: 14,
            backgroundColor: c.surface,
            gap: 12,
            flexWrap: "wrap",
          },
        ]}
      >
        <View style={[s.row, { gap: 10, flex: 1, minWidth: 200 }]}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: c.pale,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="route" size={16} color={c.green} />
          </View>
          <View style={{ gap: 2 }}>
            <Text style={[t["title-3"], { fontSize: 13, fontWeight: "600" }]}>
              {short(search.pickup.label)} to {short(search.dropoff.label)}
            </Text>
            <Text style={[t["caption-5"], { fontSize: 11 }]}>
              {dateLabel(search.date + "T12:00:00")} · {search.seats} seat(s)
            </Text>
          </View>
        </View>

        <Button
          secondary
          size="sm"
          onPress={() => navigation.goBack()}
          icon="search"
          iconPosition="left"
        >
          Modify search
        </Button>
      </View>

      <ErrorBox message={error} />
      {error && (
        <Button secondary onPress={() => void load()}>
          Try again
        </Button>
      )}

      {loading ? (
        <Loading />
      ) : !error && results.length === 0 ? (
        <Empty
          title="No rides along that route yet"
          body="Drivers often post trips 1-2 days in advance. Try another date or a nearby pickup point."
          action="Adjust my search"
          onPress={() => navigation.goBack()}
        />
      ) : (
        <View style={{ gap: 14 }}>
          <Text style={[t["body-6"], { fontWeight: "600", color: c.ink }]}>
            {results.length} matching {results.length === 1 ? "ride" : "rides"}
          </Text>

          {results.map((m, index) => (
            <FadeInView key={m.trip.id} delay={index * 60}>
              <TripCard
                match={m}
                onPress={() =>
                  navigation.navigate("TripDetail", {
                    id: m.trip.id,
                    match: m,
                    search,
                  })
                }
              />
            </FadeInView>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
