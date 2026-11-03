import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { TripMatch, Search } from "../types";
import { type as t, shared as s, short, dateLabel } from "../theme";
import {
  ScreenHeading,
  ErrorBox,
  Empty,
  Loading,
  Button,
} from "../components/UI";
import TripCard from "../components/TripCard";
export default function SearchResultsScreen({ navigation, route }: any) {
  const search: Search = route.params.search;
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
      contentContainerStyle={s.page}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={() => void load()} />
      }
    >
      <ScreenHeading
        eyebrow="YOUR NEXT JOURNEY"
        title={`${short(search.pickup.label)} → ${short(search.dropoff.label)}`}
        body={`${dateLabel(search.date + "T12:00:00")} · ${search.seats} ${search.seats === 1 ? "seat" : "seats"}`}
        back={() => navigation.goBack()}
      />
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
          body="Try another date or a nearby pickup point. Your next shared journey could be just around the corner."
          action="Adjust my search"
          onPress={() => navigation.goBack()}
        />
      ) : (
        <View style={{ gap: 16 }}>
          <Text style={t["body-6"]}>
            {results.length} matching {results.length === 1 ? "ride" : "rides"}{" "}
            · Closest pickup first
          </Text>
          {results.map((m) => (
            <TripCard
              key={m.trip.id}
              match={m}
              onPress={() =>
                navigation.navigate("TripDetail", {
                  id: m.trip.id,
                  match: m,
                  search,
                })
              }
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
