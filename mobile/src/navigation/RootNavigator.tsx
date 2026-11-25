import React from "react";
import {
  View,
  Text,
  Pressable,
  Platform,
} from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../auth/AuthContext";
import {
  colors as c,
  type as t,
  shared as s,
  useResponsive,
  shadows,
} from "../theme";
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

const labels: Record<
  string,
  { label: string; icon: string; mobile: string; subtitle?: string }
> = {
  Find: {
    label: "Find a ride",
    icon: "search",
    mobile: "Find",
    subtitle: "Search passenger routes",
  },
  Offer: {
    label: "Offer a ride",
    icon: "plus",
    mobile: "Offer",
    subtitle: "Share your empty seats",
  },
  Trips: {
    label: "My trips",
    icon: "car",
    mobile: "Trips",
    subtitle: "Driver route dashboard",
  },
  Bookings: {
    label: "My bookings",
    icon: "ticket",
    mobile: "Bookings",
    subtitle: "Passenger reservations",
  },
  Profile: {
    label: "Profile & Safety",
    icon: "person",
    mobile: "Profile",
    subtitle: "Driver ID & emergency contacts",
  },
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

  if (wide) {
    return (
      <View
        style={{
          width: 260,
          backgroundColor: c.surface,
          padding: 24,
          paddingTop: 32,
          borderRightColor: c.line,
          borderRightWidth: 1,
          justifyContent: "space-between",
          ...shadows.sm,
        }}
      >
        <View style={{ gap: 28 }}>
          <Brand />

          <View style={{ gap: 4 }}>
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
        </View>

        <View style={{ gap: 12 }}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate("Profile")}
            style={({ hovered }: any) => [
              s.row,
              {
                gap: 12,
                padding: 10,
                borderRadius: 12,
                backgroundColor: hovered ? c.pale : c.bgSubtle,
              },
            ]}
          >
            <Avatar name={user?.name || "User"} size={36} />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={[t["title-3"], { fontSize: 14 }]}>
                {user?.name}
              </Text>
              <Text style={[t["caption-5"], { color: c.muted, fontSize: 11 }]}>
                Profile & safety
              </Text>
            </View>
          </Pressable>
        </View>
      </View>
    );
  }

  // Mobile Bottom Navigation Bar
  return (
    <View
      style={{
        flexDirection: "row",
        paddingBottom: Math.max(insets.bottom, 10),
        paddingTop: 8,
        backgroundColor: c.surface,
        borderTopColor: c.line,
        borderTopWidth: 1,
        ...shadows.md,
      }}
    >
      {state.routes.map((r: any, i: number) => (
        <NavItem
          key={r.key}
          route={r}
          selected={state.index === i}
          wide={false}
          navigation={navigation}
        />
      ))}
    </View>
  );
}

function NavItem({ route, selected, wide, navigation }: any) {
  const item = labels[route.name] || {
    label: route.name,
    icon: "route",
    mobile: route.name,
  };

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
          ? [
              {
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: 10,
                backgroundColor: selected
                  ? c.green
                  : hovered
                    ? c.pale
                    : "transparent",
                opacity: pressed ? 0.85 : 1,
              },
              Platform.OS === "web"
                ? ({
                    transition: "all 0.15s ease",
                    cursor: "pointer",
                  } as any)
                : {},
            ]
          : {
              flex: 1,
              alignItems: "center",
              paddingVertical: 4,
              gap: 3,
              opacity: pressed ? 0.7 : 1,
            }
      }
    >
      {wide ? (
        <>
          <Icon
            name={item.icon}
            color={selected ? "#FFFFFF" : c.muted}
            size={18}
          />
          <Text
            style={[
              t["title-3"],
              {
                color: selected ? "#FFFFFF" : c.inkSecondary,
                fontWeight: selected ? "700" : "500",
                fontSize: 14,
              },
            ]}
          >
            {item.label}
          </Text>
          {selected && (
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 99,
                backgroundColor: c.lime,
                marginLeft: "auto",
              }}
            />
          )}
        </>
      ) : (
        <View
          style={{
            alignItems: "center",
            paddingHorizontal: 12,
            paddingVertical: 4,
            borderRadius: 16,
            backgroundColor: selected ? c.pale : "transparent",
            gap: 2,
          }}
        >
          <Icon
            name={item.icon}
            color={selected ? c.green : c.muted}
            size={20}
          />
          <Text
            style={[
              t["caption-5"],
              {
                color: selected ? c.green : c.muted,
                fontWeight: selected ? "700" : "500",
                fontSize: 11,
              },
            ]}
          >
            {item.mobile}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

function Main() {
  const { isDesktop } = useResponsive();

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        tabBar={(props) => <Menu {...props} wide={isDesktop} />}
        screenOptions={{
          headerShown: false,
          tabBarPosition: isDesktop ? "left" : "bottom",
          animation: "none",
          sceneStyle: {
            backgroundColor: c.bg,
          },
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

  if (loading) {
    return (
      <View
        style={{
          padding: 32,
          backgroundColor: c.bg,
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          gap: 24,
        }}
      >
        <Brand />
        <View style={{ width: "100%", maxWidth: 400 }}>
          <Loading />
        </View>
      </View>
    );
  }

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
            `${options?.title ?? route?.name ?? "Journey"} · Blah Blah`,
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
