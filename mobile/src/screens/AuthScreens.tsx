import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useAuth } from "../auth/AuthContext";
import { colors as c, type as t, shared as s } from "../theme";
import { Brand, Button, Input, ErrorBox } from "../components/UI";
import { errorMessage } from "../api/client";
import RouteMap from "../components/RouteMap";
export function AuthScreen({ navigation, route }: any) {
  const register = route.name === "Register";
  const auth = useAuth();
  const wide = useWindowDimensions().width > 950;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (demo = false) => {
    setError("");
    const em = demo ? "meera@ridealong.test" : email.trim();
    const pw = demo ? "password123" : password;
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ||
      pw.length < 8 ||
      (register && !name.trim())
    ) {
      setError(
        "Enter a valid email, a password with at least 8 characters" +
          (register ? ", and your name." : "."),
      );
      return;
    }
    setBusy(true);
    try {
      if (register)
        await auth.register(name.trim(), em, pw, phone.trim() || undefined);
      else await auth.login(em, pw);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: c.bg }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            flex: 1,
            flexDirection: wide ? "row" : "column",
            minHeight: wide ? 800 : undefined,
          }}
        >
          <View
            style={{
              flex: wide ? 1 : undefined,
              padding: wide ? 48 : 24,
              gap: 32,
            }}
          >
            <Brand />
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                gap: 24,
                paddingVertical: wide ? 48 : 16,
              }}
            >
              <View style={[s.row, { gap: 8 }]}>
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 8,
                    backgroundColor: c.green,
                  }}
                />
                <Text style={t["caption-3"]}>LESS SOLO. MORE SHARED.</Text>
              </View>
              <Text
                style={[
                  wide ? t["heading-1"] : t["heading-3"],
                  { maxWidth: 600 },
                ]}
              >
                Good roads.{"\n"}Better company.
              </Text>
              <Text style={[t["body-3"], { maxWidth: 400, color: c.muted }]}>
                A seat for your journey. Company for the road. Find people going
                your way.
              </Text>
              {wide && (
                <View style={{ height: 360, marginTop: 8 }}>
                  <RouteMap hero />
                </View>
              )}
            </View>
            <Text style={t["caption-5"]}>Made for the journeys between.</Text>
          </View>
          <View
            style={{
              flex: wide ? 0.9 : undefined,
              backgroundColor: "white",
              justifyContent: "center",
              padding: wide ? 64 : 24,
            }}
          >
            <View
              style={{
                width: "100%",
                maxWidth: 400,
                alignSelf: "center",
                gap: 24,
              }}
            >
              <View style={{ gap: 8 }}>
                <Text style={t["caption-3"]}>
                  YOUR NEXT CHAPTER STARTS HERE
                </Text>
                <Text style={t["heading-3"]}>
                  {register ? "Come along." : "Welcome back."}
                </Text>
                <Text style={t["body-6"]}>
                  {register
                    ? "One account. Ride or drive whenever you like."
                    : "A familiar route. A few new faces."}
                </Text>
              </View>
              {register && (
                <Input
                  label="Your name"
                  value={name}
                  onChangeText={setName}
                  placeholder="Full name"
                />
              )}
              <Input
                label="Email address"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="At least 8 characters"
                secureTextEntry
                autoCapitalize="none"
              />
              {register && (
                <Input
                  label="Phone (optional)"
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Your mobile number"
                  keyboardType="phone-pad"
                />
              )}
              <ErrorBox message={error} />
              <Button onPress={() => void submit()} loading={busy} icon="arrow">
                {register ? "Create your account" : "Sign in"}
              </Button>
              <View
                style={[
                  s.row,
                  { justifyContent: "center", gap: 8, flexWrap: "wrap" },
                ]}
              >
                <Text style={t["body-6"]}>
                  {register
                    ? "Already part of the journey?"
                    : "New around here?"}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setError("");
                    navigation.navigate(register ? "Login" : "Register");
                  }}
                >
                  <Text
                    style={[t["body-6"], { color: c.green, fontWeight: "600" }]}
                  >
                    {register ? "Sign in" : "Create an account"}
                  </Text>
                </Pressable>
              </View>
              {!register && (
                <View
                  style={{
                    backgroundColor: c.bg,
                    padding: 16,
                    borderRadius: 12,
                    gap: 12,
                  }}
                >
                  <Text style={[t["caption-3"], { color: c.green }]}>
                    TAKE A LOOK AROUND
                  </Text>
                  <Text style={t["body-6"]}>
                    Use the seeded rider account to try the complete booking
                    journey.
                  </Text>
                  <Button
                    secondary
                    disabled={busy}
                    onPress={() => void submit(true)}
                    icon="arrow"
                  >
                    Try the demo account
                  </Button>
                </View>
              )}
              <Text style={[t["caption-5"], { textAlign: "center" }]}>
                Shared journeys. Clear fares. Your choice.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
