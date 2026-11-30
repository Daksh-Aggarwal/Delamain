import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, Pressable, Platform } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../auth/AuthContext";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import {
  DriverDocType,
  DriverVerificationView,
  EmergencyContact,
  Gender,
  Review,
} from "../types";
import {
  type as t,
  shared as s,
  colors as c,
  useResponsive,
  shadows,
} from "../theme";
import {
  Avatar,
  Button,
  Input,
  ErrorBox,
  VerifiedBadge,
  RatingBadge,
  Icon,
  FadeInView,
} from "../components/UI";
import SosModal from "../components/SosModal";

const DOC_OPTIONS: {
  type: DriverDocType;
  label: string;
  placeholder: string;
  sample: string;
}[] = [
  {
    type: "AADHAAR",
    label: "Aadhaar",
    placeholder: "12-digit Aadhaar (e.g. 2345 6789 1234)",
    sample: "2345 6789 1234",
  },
  {
    type: "PAN",
    label: "PAN",
    placeholder: "10-char PAN (e.g. ABCDE1234F)",
    sample: "ABCDE1234F",
  },
  {
    type: "PASSPORT",
    label: "Passport",
    placeholder: "Indian Passport (e.g. Z1234567)",
    sample: "Z1234567",
  },
  {
    type: "DRIVING_LICENSE",
    label: "Driving License",
    placeholder: "State + 13 digits (e.g. PB1120200012345)",
    sample: "PB1120200012345",
  },
];

type ProfileTab = "account" | "safety" | "reviews";

export default function ProfileScreen() {
  const { user, logout, refresh } = useAuth();
  const { contentPadding, isMobile } = useResponsive();
  const [tab, setTab] = useState<ProfileTab>("account");

  const [docType, setDocType] = useState<DriverDocType>("AADHAAR");
  const [docNumber, setDocNumber] = useState("");
  const [holderName, setHolderName] = useState(user?.name ?? "");
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [verifyResult, setVerifyResult] =
    useState<DriverVerificationView | null>(null);

  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [ecName, setEcName] = useState("");
  const [ecPhone, setEcPhone] = useState("");
  const [ecRelation, setEcRelation] = useState("");
  const [ecBusy, setEcBusy] = useState(false);
  const [ecError, setEcError] = useState("");
  const [sosVisible, setSosVisible] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);

  const userId = user?.id;
  const loadSafety = useCallback(async () => {
    try {
      const [status, list, userRev] = await Promise.all([
        api.driverVerificationStatus(),
        api.emergencyContacts(),
        userId
          ? api
              .userReviews(userId)
              .catch(() => ({
                averageRating: 0,
                totalReviews: 0,
                reviews: [] as Review[],
              }))
          : Promise.resolve({
              averageRating: 0,
              totalReviews: 0,
              reviews: [] as Review[],
            }),
      ]);
      if (status.verified) setVerifyResult(status);
      setContacts(list);
      setReviews(userRev.reviews || []);
    } catch {
      // Ignore transient load errors on focus; actions surface their own errors.
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      void loadSafety();
      void refresh().catch(() => {});
    }, [loadSafety, refresh]),
  );

  const selectedDoc = DOC_OPTIONS.find((d) => d.type === docType)!;

  const submitVerification = async () => {
    if (!docNumber.trim()) {
      setVerifyError("Enter your document number to verify.");
      return;
    }
    setVerifyBusy(true);
    setVerifyError("");
    try {
      const res = await api.verifyDriverId(
        docType,
        docNumber.trim(),
        holderName.trim() || undefined,
      );
      setVerifyResult(res);
      setDocNumber("");
      await refresh();
    } catch (e) {
      setVerifyError(errorMessage(e));
    } finally {
      setVerifyBusy(false);
    }
  };

  const addContact = async () => {
    if (!ecName.trim() || !ecPhone.trim()) {
      setEcError("Enter both a contact name and phone number.");
      return;
    }
    setEcBusy(true);
    setEcError("");
    try {
      await api.addEmergencyContact(
        ecName.trim(),
        ecPhone.trim(),
        ecRelation.trim() || undefined,
      );
      setEcName("");
      setEcPhone("");
      setEcRelation("");
      setContacts(await api.emergencyContacts());
    } catch (e) {
      setEcError(errorMessage(e));
    } finally {
      setEcBusy(false);
    }
  };

  const removeContact = async (id: number) => {
    setEcBusy(true);
    setEcError("");
    try {
      await api.deleteEmergencyContact(id);
      setContacts(await api.emergencyContacts());
    } catch (e) {
      setEcError(errorMessage(e));
    } finally {
      setEcBusy(false);
    }
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        s.page,
        {
          maxWidth: 820,
          padding: contentPadding,
          gap: 16,
        },
      ]}
    >
      {/* Compact Profile Summary Header */}
      <View
        style={[
          s.card,
          shadows.sm,
          {
            padding: isMobile ? 16 : 20,
            borderRadius: 16,
            backgroundColor: c.surface,
            gap: 16,
          },
        ]}
      >
        <View
          style={[
            s.row,
            {
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
            },
          ]}
        >
          <View style={[s.row, { gap: 14, flex: 1, minWidth: 220 }]}>
            <Avatar name={user!.name} size={52} />
            <View style={{ gap: 4, flex: 1 }}>
              <View style={[s.row, { gap: 8, flexWrap: "wrap" }]}>
                <Text style={[t["heading-5"], { fontWeight: "800" }]}>
                  {user!.name}
                </Text>
                {user?.driverVerified && (
                  <VerifiedBadge label="Verified" />
                )}
                <RatingBadge
                  rating={user?.averageRating}
                  count={user?.totalReviews}
                />
              </View>
              <Text style={[t["body-6"], { color: c.muted, fontSize: 13 }]}>
                {user!.email}
                {user?.phone ? ` · ${user.phone}` : ""}
              </Text>
            </View>
          </View>

          <Button
            danger
            secondary
            onPress={() => void logout()}
            size="sm"
          >
            Sign out
          </Button>
        </View>
      </View>

      {/* Segmented Tab Bar */}
      <View
        style={[
          s.row,
          {
            backgroundColor: c.bgSubtle,
            padding: 4,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: c.line,
            gap: 4,
          },
        ]}
      >
        {[
          { key: "account" as ProfileTab, label: "Account & ID" },
          { key: "safety" as ProfileTab, label: "Safety & SOS" },
          { key: "reviews" as ProfileTab, label: "Impact & Reviews" },
        ].map((item) => {
          const active = tab === item.key;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(item.key)}
              style={[
                {
                  flex: 1,
                  paddingVertical: 8,
                  paddingHorizontal: 10,
                  borderRadius: 8,
                  alignItems: "center",
                  backgroundColor: active ? c.surface : "transparent",
                  ...(active ? shadows.sm : {}),
                },
                Platform.OS === "web" ? ({ cursor: "pointer" } as any) : {},
              ]}
            >
              <Text
                style={[
                  t["body-6"],
                  {
                    fontWeight: active ? "700" : "500",
                    color: active ? c.ink : c.muted,
                    fontSize: 13,
                  },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Tab 1: Account & Driver Verification */}
      {tab === "account" && (
        <FadeInView key="tab-account">
          <View style={{ gap: 16 }}>
            {/* Gender Preference Card */}
            <View
              style={[
                s.card,
                shadows.sm,
                {
                  padding: 20,
                  borderRadius: 16,
                  backgroundColor: c.surface,
                  gap: 10,
                },
              ]}
            >
              <Text style={[t["title-3"], { fontWeight: "700" }]}>
                Gender
              </Text>
              <View style={[s.row, { gap: 8 }]}>
                {(["FEMALE", "MALE", "OTHER"] as Gender[]).map((g) => {
                  const sel = (user?.gender || "OTHER") === g;
                  return (
                    <Pressable
                      key={g}
                      onPress={async () => {
                        try {
                          await api.updateGender(g);
                          await refresh();
                        } catch {
                          // ignore
                        }
                      }}
                      style={[
                        s.row,
                        {
                          flex: 1,
                          paddingVertical: 8,
                          paddingHorizontal: 10,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: sel ? c.green : c.line,
                          backgroundColor: sel ? c.pale : c.bgSubtle,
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
                            fontSize: 13,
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

            {/* Driver ID Verification Card */}
            <View
              style={[
                s.card,
                shadows.sm,
                {
                  gap: 16,
                  padding: 20,
                  borderRadius: 16,
                  backgroundColor: c.surface,
                },
              ]}
            >
              <View style={[s.row, { gap: 8 }]}>
                <Icon name="shield" size={18} color={c.green} />
                <Text style={[t["heading-5"], { fontWeight: "700" }]}>
                  Driver ID verification
                </Text>
              </View>

              {user?.driverVerified && (
                <View
                  style={[
                    s.row,
                    {
                      backgroundColor: c.pale,
                      padding: 12,
                      borderRadius: 10,
                      gap: 10,
                      borderWidth: 1,
                      borderColor: "#A7F3D0",
                    },
                  ]}
                >
                  <Icon name="check" size={18} color={c.greenMid} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={[
                        t["title-3"],
                        { color: c.green, fontWeight: "700", fontSize: 13 },
                      ]}
                    >
                      Verified · {user.driverDocType?.replace("_", " ")} (
                      {user.driverDocMasked})
                    </Text>
                    {verifyResult?.referenceId && (
                      <Text
                        style={[
                          t["caption-5"],
                          { color: c.greenMid, fontSize: 11 },
                        ]}
                      >
                        Ref: {verifyResult.referenceId}
                      </Text>
                    )}
                  </View>
                </View>
              )}

              <View style={{ gap: 6 }}>
                <Text style={s.label}>Document type</Text>
                <View style={[s.row, { gap: 8, flexWrap: "wrap" }]}>
                  {DOC_OPTIONS.map((opt) => {
                    const active = opt.type === docType;
                    return (
                      <Pressable
                        key={opt.type}
                        accessibilityRole="button"
                        onPress={() => {
                          setDocType(opt.type);
                          setVerifyError("");
                        }}
                        style={({ pressed, hovered }: any) => [
                          {
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 8,
                            borderWidth: 1,
                            borderColor: active ? c.green : c.line,
                            backgroundColor: active
                              ? c.green
                              : hovered
                              ? c.pale
                              : c.surface,
                            opacity: pressed ? 0.8 : 1,
                          },
                          Platform.OS === "web"
                            ? ({ cursor: "pointer" } as any)
                            : {},
                        ]}
                      >
                        <Text
                          style={[
                            t["body-6"],
                            {
                              color: active ? "#FFFFFF" : c.ink,
                              fontWeight: active ? "700" : "500",
                              fontSize: 12,
                            },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View
                style={{
                  flexDirection: isMobile ? "column" : "row",
                  gap: 12,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Input
                    label="Document number"
                    placeholder={selectedDoc.placeholder}
                    value={docNumber}
                    onChangeText={setDocNumber}
                    autoCapitalize="characters"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Input
                    label="Name on document"
                    placeholder={user!.name}
                    value={holderName}
                    onChangeText={setHolderName}
                  />
                </View>
              </View>

              <ErrorBox message={verifyError} />

              <View style={[s.row, { gap: 10, flexWrap: "wrap" }]}>
                <Button
                  loading={verifyBusy}
                  onPress={() => void submitVerification()}
                  size="md"
                >
                  {user?.driverVerified ? "Re-verify ID" : "Verify ID"}
                </Button>
                <Button
                  secondary
                  disabled={verifyBusy}
                  onPress={() => setDocNumber(selectedDoc.sample)}
                  size="md"
                >
                  Use sample
                </Button>
              </View>
            </View>
          </View>
        </FadeInView>
      )}

      {/* Tab 2: Safety & SOS Contacts */}
      {tab === "safety" && (
        <FadeInView key="tab-safety">
          <View
            style={[
              s.card,
              shadows.sm,
              {
                gap: 16,
                padding: 20,
                borderRadius: 16,
                backgroundColor: c.surface,
              },
            ]}
          >
            <View
              style={[
                s.row,
                {
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                },
              ]}
            >
              <View style={[s.row, { gap: 8, flex: 1 }]}>
                <Icon name="alert" size={18} color={c.red} />
                <Text style={[t["heading-5"], { fontWeight: "700" }]}>
                  Emergency contacts ({contacts.length}/3)
                </Text>
              </View>

              <Button danger size="sm" onPress={() => setSosVisible(true)}>
                Trigger SOS
              </Button>
            </View>

            {contacts.length > 0 && (
              <View style={{ gap: 8 }}>
                {contacts.map((ec) => (
                  <View
                    key={ec.id}
                    style={[
                      s.row,
                      {
                        justifyContent: "space-between",
                        backgroundColor: c.bgSubtle,
                        padding: 12,
                        borderRadius: 10,
                        gap: 12,
                        borderWidth: 1,
                        borderColor: c.lineLight,
                      },
                    ]}
                  >
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        style={[
                          t["title-3"],
                          { fontSize: 14, fontWeight: "600" },
                        ]}
                      >
                        {ec.name}
                      </Text>
                      <Text
                        style={[
                          t["caption-5"],
                          { color: c.muted, fontSize: 12 },
                        ]}
                      >
                        {ec.phone}
                        {ec.relation ? ` · ${ec.relation}` : ""}
                      </Text>
                    </View>
                    <Button
                      danger
                      secondary
                      size="sm"
                      disabled={ecBusy}
                      onPress={() => void removeContact(ec.id)}
                    >
                      Remove
                    </Button>
                  </View>
                ))}
              </View>
            )}

            {contacts.length < 3 && (
              <View
                style={{
                  gap: 12,
                  paddingTop: contacts.length ? 8 : 0,
                  borderTopWidth: contacts.length ? 1 : 0,
                  borderTopColor: c.lineLight,
                }}
              >
                <Text style={s.label}>Add contact</Text>
                <View
                  style={{
                    flexDirection: isMobile ? "column" : "row",
                    gap: 10,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Input
                      label="Name"
                      placeholder="e.g. Priya Sharma"
                      value={ecName}
                      onChangeText={setEcName}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Input
                      label="Phone"
                      placeholder="e.g. 9876500099"
                      value={ecPhone}
                      onChangeText={setEcPhone}
                      keyboardType="phone-pad"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Input
                      label="Relation"
                      placeholder="e.g. Parent"
                      value={ecRelation}
                      onChangeText={setEcRelation}
                    />
                  </View>
                </View>
                <ErrorBox message={ecError} />
                <Button
                  secondary
                  size="md"
                  loading={ecBusy}
                  onPress={() => void addContact()}
                  style={{ alignSelf: "flex-start" }}
                >
                  Save contact
                </Button>
              </View>
            )}
          </View>
        </FadeInView>
      )}

      {/* Tab 3: Eco Impact & Reviews */}
      {tab === "reviews" && (
        <FadeInView key="tab-reviews">
          <View style={{ gap: 16 }}>
            {/* Compact Impact Metrics Row */}
            <View
              style={{
                flexDirection: isMobile ? "column" : "row",
                gap: 12,
              }}
            >
              <View
                style={[
                  s.card,
                  shadows.sm,
                  s.row,
                  {
                    flex: 1,
                    padding: 16,
                    borderRadius: 14,
                    backgroundColor: "#F0FDF4",
                    borderColor: "#BBF7D0",
                    gap: 12,
                  },
                ]}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: "#DCFCE7",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="leaf" size={20} color="#15803D" />
                </View>
                <View>
                  <Text
                    style={[
                      t["heading-5"],
                      { color: "#166534", fontWeight: "800" },
                    ]}
                  >
                    {(user?.co2SavedKg || 0).toFixed(1)} kg
                  </Text>
                  <Text style={[t["caption-5"], { color: "#15803D" }]}>
                    CO₂ emissions saved
                  </Text>
                </View>
              </View>

              <View
                style={[
                  s.card,
                  shadows.sm,
                  s.row,
                  {
                    flex: 1,
                    padding: 16,
                    borderRadius: 14,
                    backgroundColor: c.surface,
                    gap: 12,
                  },
                ]}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: c.pale,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="car" size={20} color={c.green} />
                </View>
                <View>
                  <Text
                    style={[
                      t["heading-5"],
                      { color: c.ink, fontWeight: "800" },
                    ]}
                  >
                    {user?.completedRides || 0}
                  </Text>
                  <Text style={[t["caption-5"], { color: c.muted }]}>
                    Completed rides
                  </Text>
                </View>
              </View>
            </View>

            {/* Reviews List */}
            <View
              style={[
                s.card,
                shadows.sm,
                {
                  gap: 14,
                  padding: 20,
                  borderRadius: 16,
                  backgroundColor: c.surface,
                },
              ]}
            >
              <View
                style={[
                  s.row,
                  { justifyContent: "space-between", alignItems: "center" },
                ]}
              >
                <View style={[s.row, { gap: 8, alignItems: "center" }]}>
                  <Icon name="star-filled" size={18} color="#F59E0B" />
                  <Text style={[t["heading-5"], { fontWeight: "700" }]}>
                    Reviews ({reviews.length})
                  </Text>
                </View>
                <RatingBadge
                  rating={user?.averageRating}
                  count={user?.totalReviews}
                />
              </View>

              {!reviews.length ? (
                <Text style={[t["body-6"], { color: c.muted, fontSize: 13 }]}>
                  No reviews yet. Complete carpool trips to receive ratings.
                </Text>
              ) : (
                <View style={{ gap: 10 }}>
                  {reviews.map((r) => (
                    <View
                      key={r.id}
                      style={{
                        backgroundColor: c.bgSubtle,
                        padding: 12,
                        borderRadius: 10,
                        gap: 6,
                        borderWidth: 1,
                        borderColor: c.lineLight,
                      }}
                    >
                      <View
                        style={[
                          s.row,
                          {
                            justifyContent: "space-between",
                            alignItems: "center",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            t["title-3"],
                            { fontSize: 13, fontWeight: "700" },
                          ]}
                        >
                          {r.reviewerName}
                        </Text>
                        <View style={[s.row, { gap: 2 }]}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Icon
                              key={star}
                              name={star <= r.rating ? "star-filled" : "star"}
                              size={12}
                              color={star <= r.rating ? "#F59E0B" : "#CBD5E1"}
                            />
                          ))}
                        </View>
                      </View>
                      {r.comment && (
                        <Text
                          style={[
                            t["body-6"],
                            { color: c.inkSecondary, fontSize: 12 },
                          ]}
                        >
                          {r.comment}
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        </FadeInView>
      )}

      <SosModal
        visible={sosVisible}
        onClose={() => setSosVisible(false)}
        onResolved={() => void loadSafety()}
      />
    </ScrollView>
  );
}
