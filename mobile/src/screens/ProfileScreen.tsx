import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useAuth } from "../auth/AuthContext";
import { type as t, shared as s } from "../theme";
import { ScreenHeading, Avatar, Button } from "../components/UI";
export default function ProfileScreen() {
  const { user, logout } = useAuth();
  return (
    <ScrollView contentContainerStyle={s.page}>
      <ScreenHeading title="Your profile" body="Your account details." />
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
        <Button secondary onPress={() => void logout()}>
          Sign out
        </Button>
      </View>
      <View style={{ gap: 8, maxWidth: 640 }}>
        <Text style={t["caption-3"]}>ABOUT THIS PROJECT</Text>
        <Text style={t["body-6"]}>
          Blah Blah is a student carpool project. Your account details and
          booking locations are stored by the project backend. There are no
          payments, live tracking or identity checks. Use demo information while
          evaluating the app.
        </Text>
      </View>
    </ScrollView>
  );
}
