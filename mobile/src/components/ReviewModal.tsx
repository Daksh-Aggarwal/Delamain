import React, { useState } from "react";
import { View, Text, Modal, Pressable } from "react-native";
import { api } from "../api/endpoints";
import { errorMessage } from "../api/client";
import { colors as c, type as t, shared as s } from "../theme";
import { Button, ErrorBox, Input, Icon } from "./UI";

export default function ReviewModal({
  visible,
  tripId,
  revieweeId,
  revieweeName,
  role = "driver",
  onClose,
  onSubmitted,
}: {
  visible: boolean;
  tripId: number;
  revieweeId: number;
  revieweeName: string;
  role?: string;
  onClose: () => void;
  onSubmitted?: () => void;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setRating(5);
    setComment("");
    setError("");
    setBusy(false);
    onClose();
  };

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      await api.createReview(tripId, revieweeId, rating, comment.trim() || undefined);
      close();
      onSubmitted?.();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(15,23,42,0.6)",
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <View
          style={[
            s.card,
            {
              width: "100%",
              maxWidth: 440,
              gap: 20,
              padding: 24,
            },
          ]}
        >
          <View style={{ gap: 6 }}>
            <Text style={t["heading-5"]}>Rate your {role}</Text>
            <Text style={t["body-6"]}>
              How was your experience with <Text style={{ fontWeight: "700" }}>{revieweeName}</Text>?
            </Text>
          </View>

          <ErrorBox message={error} />

          {/* Star selector */}
          <View style={[s.row, { justifyContent: "center", gap: 12, marginVertical: 8 }]}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable
                key={star}
                onPress={() => setRating(star)}
                style={{ padding: 4 }}
                accessibilityRole="button"
                accessibilityLabel={`${star} stars`}
              >
                <Icon
                  name={star <= rating ? "star-filled" : "star"}
                  size={32}
                  color={star <= rating ? "#F59E0B" : "#CBD5E1"}
                />
              </Pressable>
            ))}
          </View>

          <Text style={[t["caption-5"], { textAlign: "center", color: c.muted }]}>
            {rating === 5
              ? "Excellent experience!"
              : rating === 4
              ? "Good ride"
              : rating === 3
              ? "Average"
              : rating === 2
              ? "Below expectations"
              : "Poor experience"}
          </Text>

          <Input
            label="Comments (optional)"
            value={comment}
            onChangeText={setComment}
            placeholder="Share feedback to help others in the carpool community..."
            multiline
            numberOfLines={3}
            style={{ minHeight: 80 }}
          />

          <View style={[s.row, { gap: 12, justifyContent: "flex-end" }]}>
            <Button secondary onPress={close} disabled={busy}>
              Cancel
            </Button>
            <Button onPress={submit} loading={busy}>
              Submit Review
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}
