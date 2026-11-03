import React from "react";
import {
  View,
  Text,
  Pressable,
  useWindowDimensions,
  Platform,
} from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../auth/AuthContext";
import { colors as c, type as t, shared as s } from "../theme";
import { Brand, Icon, Avatar, Loading } from "../components/UI";
import { AuthScreen } from "../screens/AuthScreens";
import FindRideScreen from "../screens/FindRideScreen";
import SearchResultsScreen from "../screens/SearchResultsScreen";
import TripDetailScreen from "../screens/TripDetailScreen";
import OfferRideScreen from "../screens/OfferRideScreen";
import MyTripsScreen from "../screens/MyTripsScreen";
import TripRequestsScreen from "../screens/TripRequestsScreen";
import MyBookingsScreen from "../screens/MyBookingsScreen";
import ProfileScreen from "../screens/ProfileScreen";
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: c.bg,
    primary: c.green,
    card: c.surface,
    text: c.ink,
    border: c.line,
  },
};
function FindStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: c.bg },
      }}
    >
      <Stack.Screen name="FindRide" component={FindRideScreen} />
      <Stack.Screen name="Results" component={SearchResultsScreen} />
      <Stack.Screen name="TripDetail" component={TripDetailScreen} />
    </Stack.Navigator>
  );
}
function TripsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: c.bg },
      }}
    >
      <Stack.Screen name="MyTrips" component={MyTripsScreen} />
      <Stack.Screen name="TripRequests" component={TripRequestsScreen} />
    </Stack.Navigator>
  );
}
const labels: Record<string, { label: string; icon: string; mobile: string }> =
  {
    Find: { label: "Find a ride", icon: "search", mobile: "Find" },
    Offer: { label: "Offer a ride", icon: "plus", mobile: "Offer" },
    Trips: { label: "My trips", icon: "car", mobile: "Trips" },
    Bookings: { label: "My bookings", icon: "ticket", mobile: "Bookings" },
    Profile: { label: "Your profile", icon: "person", mobile: "Profile" },
  };
function Menu({
  state,
  navigation,
  wide,
}: {
  state: any;
  navigation: any;
  wide: boolean;
}) {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={
        wide
          ? {
              width: 232,
              backgroundColor: "#F0F1E9",
              padding: 24,
              paddingTop: 40,
              gap: 48,
              borderRightColor: c.line,
              borderRightWidth: 1,
            }
          : {
              flexDirection: "row",
              paddingBottom: Math.max(insets.bottom, 8),
              paddingTop: 8,
              backgroundColor: "white",
              borderTopColor: c.line,
              borderTopWidth: 1,
            }
      }
    >
      {wide && <Brand />}
      {wide && (
        <View style={{ gap: 4 }}>
          <Text
            style={[
              t["caption-3"],
              { paddingHorizontal: 12, marginBottom: 16 },
            ]}
          >
            YOUR EVERYDAY ESCAPE
          </Text>
          {state.routes.map((r: any, i: number) => (
            <NavItem
              key={r.key}
              route={r}
              selected={state.index === i}
              wide
              navigation={navigation}
            />
          ))}
        </View>
      )}
      {!wide &&
        state.routes.map((r: any, i: number) => (
          <NavItem
            key={r.key}
            route={r}
            selected={state.index === i}
            wide={false}
            navigation={navigation}
          />
        ))}
      {wide && (
        <View style={{ flex: 1, justifyContent: "flex-end", gap: 24 }}>
          <View
            style={{
              backgroundColor: "#E5E9DB",
              borderRadius: 12,
              padding: 16,
              gap: 12,
            }}
          >
            <Icon name="route" color={c.green} size={28} />
            <Text style={[t["title-3"], { color: c.green }]}>
              A little company.{"\n"}A better journey.
            </Text>
            <Text style={t["caption-5"]}>
              Good things happen along the way.
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate("Profile")}
            style={[s.row, { gap: 12 }]}
          >
            <Avatar name={user!.name} />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={t["title-3"]}>
                {user?.name.split(" ")[0]}
              </Text>
              <Text style={t["caption-5"]}>Your account ↗</Text>
            </View>
          </Pressable>
        </View>
      )}
    </View>
  );
}
function NavItem({ route, selected, wide, navigation }: any) {
  const item = labels[route.name];
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={() => {
        const event = navigation.emit({
          type: "tabPress",
          target: route.key,
          canPreventDefault: true,
        });
        if (!event.defaultPrevented) navigation.navigate(route.name);
      }}
      style={({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) =>
        wide
          ? {
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingVertical: 12,
              paddingHorizontal: 12,
              borderRadius: 8,
              backgroundColor: selected
                ? c.green
                : hovered
                  ? "#E5E9DB"
                  : "transparent",
              opacity: pressed ? 0.8 : 1,
            }
          : {
              flex: 1,
              alignItems: "center",
              paddingVertical: 8,
              gap: 4,
              opacity: pressed ? 0.7 : 1,
            }
      }
    >
      <Icon
        name={item.icon}
        color={selected ? (wide ? "#FFFFFF" : c.green) : c.muted}
        size={20}
      />
      <Text
        style={[
          wide ? t["title-3"] : t["caption-5"],
          {
            color: selected ? (wide ? "#FFFFFF" : c.green) : c.muted,
            fontWeight: selected ? "600" : "400",
          },
        ]}
      >
        {wide ? item.label : item.mobile}
      </Text>
      {wide && selected && (
        <View
          style={{
            width: 5,
            height: 5,
            borderRadius: 9,
            backgroundColor: c.lime,
            marginLeft: "auto",
          }}
        />
      )}
    </Pressable>
  );
}
function Main() {
  const wide = useWindowDimensions().width > 950;
  return (
    <View style={{ flex: 1 }}>
      {wide && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 232,
            right: 0,
            zIndex: 5,
            height: 72,
            backgroundColor: "#FBFBF7",
            borderBottomWidth: 1,
            borderBottomColor: c.line,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingLeft: 40,
            paddingRight: 40,
          }}
        >
          <Text style={t["body-6"]}>A little further, together.</Text>
          <View style={[s.row, { gap: 12 }]}>
            <Text style={t["caption-5"]}>
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </Text>
            <View style={{ height: 24, width: 1, backgroundColor: c.line }} />
            <Text
              style={[t["caption-3"], { letterSpacing: 0, color: c.green }]}
            >
              India · INR ₹
            </Text>
          </View>
        </View>
      )}
      <Tab.Navigator
        tabBar={(props) => <Menu {...props} wide={wide} />}
        screenOptions={{
          headerShown: false,
          tabBarPosition: wide ? "left" : "bottom",
          animation: "none",
          sceneStyle: { backgroundColor: c.bg, paddingTop: wide ? 72 : 0 },
        }}
      >
        <Tab.Screen name="Find" component={FindStack} />
        <Tab.Screen name="Offer" component={OfferRideScreen} />
        <Tab.Screen name="Trips" component={TripsStack} />
        <Tab.Screen name="Bookings" component={MyBookingsScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </View>
  );
}
export default function RootNavigator() {
  const { user, loading } = useAuth();
  const insets = useSafeAreaInsets();
  if (loading)
    return (
      <View
        style={{
          padding: 32,
          backgroundColor: c.bg,
          flex: 1,
          justifyContent: "center",
          gap: 32,
        }}
      >
        <Brand />
        <Loading />
      </View>
    );
  return (
    <View
      style={{
        flex: 1,
        paddingTop: Platform.OS === "web" ? 0 : insets.top,
        backgroundColor: c.bg,
      }}
    >
      <NavigationContainer
        theme={theme}
        documentTitle={{
          formatter: (options, route) =>
            `${options?.title ?? route?.name ?? "Journey"} · RideAlong`,
        }}
      >
        {user ? (
          <Main />
        ) : (
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Login" component={AuthScreen} />
            <Stack.Screen name="Register" component={AuthScreen} />
          </Stack.Navigator>
        )}
      </NavigationContainer>
    </View>
  );
}
