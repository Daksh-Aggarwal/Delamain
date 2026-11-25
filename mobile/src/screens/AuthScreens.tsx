import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useAuth } from "../auth/AuthContext";
import { Gender } from "../types";
import {
  colors as c,
  type as t,
  shared as s,
  useResponsive,
  shadows,
} from "../theme";
import { Brand, Button, Input, ErrorBox, FadeInView } from "../components/UI";
import { errorMessage } from "../api/client";
import RouteMap from "../components/RouteMap";

export function AuthScreen({ navigation, route }: any) {
  const register = route.name === "Register";
  const auth = useAuth();
  const { isDesktop, contentPadding } = useResponsive();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState<Gender>("OTHER");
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
        await auth.register(
          name.trim(),
          em,
          pw,
          phone.trim() || undefined,
          gender,
        );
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
            flexDirection: isDesktop ? "row" : "column",
          }}
        >
          {/* Left Brand / Showcase Panel (Desktop) */}
          {isDesktop && (
            <View
              style={{
                flex: 1.1,
                padding: 48,
                backgroundColor: c.surface,
                borderRightWidth: 1,
                borderRightColor: c.line,
                justifyContent: "center",
                gap: 32,
              }}
            >
              <Brand />

              <FadeInView delay={100}>
                <View style={{ gap: 20, maxWidth: 520 }}>
                  <Text
                    style={[
                      t["heading-1"],
                      { fontWeight: "800", letterSpacing: -1.5, color: c.ink },
                    ]}
                  >
                    Share your route. Travel together.
                  </Text>

                  <Text
                    style={[
                      t["body-3"],
                      { color: c.muted, fontSize: 16, lineHeight: 24 },
                    ]}
                  >
                    Blah Blah matches drivers with spare seats to passengers heading in the same direction.
                  </Text>

                  <View
                    style={{
                      height: 300,
                      borderRadius: 16,
                      overflow: "hidden",
                      borderWidth: 1,
                      borderColor: c.line,
                      marginTop: 4,
                      ...shadows.sm,
                    }}
                  >
                    <RouteMap hero />
                  </View>
                </View>
              </FadeInView>
            </View>
          )}

          {/* Right Auth Form Panel */}
          <View
            style={{
              flex: isDesktop ? 0.9 : 1,
              justifyContent: "center",
              padding: isDesktop ? 64 : contentPadding,
              backgroundColor: isDesktop ? c.bg : c.surface,
            }}
          >
            <FadeInView delay={150}>
              <View
                style={[
                  isDesktop ? s.card : {},
                  isDesktop ? shadows.md : {},
                  {
                    width: "100%",
                    maxWidth: 440,
                    alignSelf: "center",
                    gap: 24,
                    padding: isDesktop ? 32 : 16,
                    borderRadius: 20,
                    backgroundColor: c.surface,
                  },
                ]}
              >
                {!isDesktop && (
                  <View style={{ marginBottom: 12 }}>
                    <Brand />
                  </View>
                )}

                <View style={{ gap: 6 }}>
                  <Text style={[t["heading-3"], { fontWeight: "800" }]}>
                    {register ? "Create an account" : "Welcome back"}
                  </Text>
                  <Text style={[t["body-6"], { color: c.muted, fontSize: 13 }]}>
                    {register
                      ? "One unified account to both book and offer rides."
                      : "Sign in to book seats or manage your offered trips."}
                  </Text>
                </View>

                {/* Tab switch between Sign In and Register */}
                <View
                  style={[
                    s.row,
                    {
                      backgroundColor: c.bgSubtle,
                      padding: 4,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: c.lineLight,
                    },
                  ]}
                >
                  <Pressable
                    accessibilityRole="tab"
                    accessibilityState={{ selected: !register }}
                    onPress={() => {
                      setError("");
                      navigation.navigate("Login");
                    }}
                    style={[
                      {
                        flex: 1,
                        paddingVertical: 8,
                        borderRadius: 8,
                        alignItems: "center",
                        backgroundColor: !register ? c.surface : "transparent",
                        ...( !register ? shadows.sm : {} ),
                      },
                      Platform.OS === "web" ? ({ cursor: "pointer" } as any) : {},
                    ]}
                  >
                    <Text
                      style={[
                        t["body-6"],
                        {
                          fontWeight: !register ? "700" : "500",
                          color: !register ? c.ink : c.muted,
                        },
                      ]}
                    >
                      Sign in
                    </Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="tab"
                    accessibilityState={{ selected: register }}
                    onPress={() => {
                      setError("");
                      navigation.navigate("Register");
                    }}
                    style={[
                      {
                        flex: 1,
                        paddingVertical: 8,
                        borderRadius: 8,
                        alignItems: "center",
                        backgroundColor: register ? c.surface : "transparent",
                        ...( register ? shadows.sm : {} ),
                      },
                      Platform.OS === "web" ? ({ cursor: "pointer" } as any) : {},
                    ]}
                  >
                    <Text
                      style={[
                        t["body-6"],
                        {
                          fontWeight: register ? "700" : "500",
                          color: register ? c.ink : c.muted,
                        },
                      ]}
                    >
                      Register
                    </Text>
                  </Pressable>
                </View>

                {register && (
                  <Input
                    label="Full name"
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g. Meera Patel"
                    icon="person"
                  />
                )}

                <Input
                  label="Email address"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  icon="person"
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
                    label="Mobile phone number (optional)"
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="e.g. 9876543210"
                    keyboardType="phone-pad"
                  />
                )}

                {register && (
                  <View style={{ gap: 6 }}>
                    <Text style={[t["caption-3"], { color: c.muted }]}>
                      GENDER IDENTIFICATION
                    </Text>
                    <View style={[s.row, { gap: 8 }]}>
                      {(["FEMALE", "MALE", "OTHER"] as Gender[]).map((g) => {
                        const sel = gender === g;
                        return (
                          <Pressable
                            key={g}
                            onPress={() => setGender(g)}
                            style={[
                              s.row,
                              {
                                flex: 1,
                                paddingVertical: 8,
                                paddingHorizontal: 6,
                                borderRadius: 8,
                                borderWidth: 1,
                                borderColor: sel ? c.green : c.line,
                                backgroundColor: sel ? c.pale : c.surface,
                                justifyContent: "center",
                              },
                            ]}
                          >
                            <Text
                              style={[
                                t["caption-5"],
                                {
                                  color: sel ? c.green : c.ink,
                                  fontWeight: sel ? "700" : "500",
                                },
                              ]}
                            >
                              {g === "FEMALE"
                                ? "Female"
                                : g === "MALE"
                                ? "Male"
                                : "Other"}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}

                <ErrorBox message={error} />

                <Button
                  onPress={() => void submit()}
                  loading={busy}
                  icon="arrow"
                  size="lg"
                >
                  {register ? "Create your account" : "Sign in to Blah Blah"}
                </Button>

                {!register && (
                  <View
                    style={{
                      backgroundColor: c.bgSubtle,
                      padding: 14,
                      borderRadius: 12,
                      gap: 8,
                      borderWidth: 1,
                      borderColor: c.lineLight,
                    }}
                  >
                    <Text style={[t["body-6"], { color: c.muted, fontSize: 12 }]}>
                      Want to explore quickly? Sign in with the demo account.
                    </Text>
                    <Button
                      secondary
                      size="sm"
                      disabled={busy}
                      onPress={() => void submit(true)}
                      icon="arrow"
                    >
                      Sign in as Meera
                    </Button>
                  </View>
                )}
              </View>
            </FadeInView>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
