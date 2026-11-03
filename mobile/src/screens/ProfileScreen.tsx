import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useAuth } from "../auth/AuthContext";
import { type as t, shared as s, colors as c } from "../theme";
import { ScreenHeading, Avatar, Button } from "../components/UI";
export default function ProfileScreen() {
  const { user, logout } = useAuth();
  return (
    <ScrollView contentContainerStyle={s.page}>
      <ScreenHeading
        eyebrow="A FAMILIAR FACE"
        title="Your profile"
        body="One account for both sides of the journey."
      />
      <View style={[s.card, { maxWidth: 640, gap: 24 }]}>
        <Avatar name={user!.name} size={64} />
        <Text style={t["heading-5"]}>{user!.name}</Text>
        <View style={{ gap: 8 }}>
          <Text style={t["caption-3"]}>EMAIL ADDRESS</Text>
          <Text style={t["body-3"]}>{user!.email}</Text>
        </View>
        {user?.phone && (
          <View style={{ gap: 8 }}>
            <Text style={t["caption-3"]}>PHONE</Text>
            <Text style={t["body-3"]}>{user.phone}</Text>
          </View>
        )}
        <View
          style={{
            backgroundColor: c.pale,
            padding: 16,
            borderRadius: 8,
            gap: 8,
          }}
        >
          <Text style={[t["heading-6"], { color: c.green }]}>
            Ride today. Drive tomorrow.
          </Text>
          <Text style={t["body-6"]}>
            You can find a ride or offer your spare seats from the same account.
            No switching roles needed.
          </Text>
        </View>
        <Button secondary onPress={() => void logout()}>
          Sign out
        </Button>
      </View>
      <View style={{ gap: 8, maxWidth: 640 }}>
        <Text style={t["caption-3"]}>ABOUT THIS PROJECT</Text>
        <Text style={t["body-6"]}>
          RideAlong is a student carpool project. Your account details and
          booking locations are stored by the project backend. There are no
          payments, live tracking or identity checks. Use demo information while
          evaluating the app.
        </Text>
      </View>
    </ScrollView>
  );
}
