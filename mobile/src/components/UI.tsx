import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  ViewStyle,
  Modal,
} from "react-native";
import { colors as c, type as t, shared as s } from "../theme";
export function Icon({
  name,
  size = 20,
  color = c.ink,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  const line = (
    x: number,
    y: number,
    w: number,
    h: number,
    rotate = 0,
    key = 0,
  ) => (
    <View
      key={key}
      style={{
        position: "absolute",
        left: x * size,
        top: y * size,
        width: w * size,
        height: h * size,
        backgroundColor: color,
        borderRadius: 2,
        transform: [{ rotate: `${rotate}deg` }],
      }}
    />
  );
  const ring = (x: number, y: number, r: number, key = 0) => (
    <View
      key={key}
      style={{
        position: "absolute",
        left: x * size,
        top: y * size,
        width: r * size,
        height: r * size,
        borderWidth: 1.6,
        borderColor: color,
        borderRadius: 99,
      }}
    />
  );
  return (
    <View accessibilityElementsHidden style={{ width: size, height: size }}>
      {name === "search" ? (
        <>
          {ring(0.1, 0.1, 0.55)}
          {line(0.6, 0.7, 0.34, 0.075, 45)}
        </>
      ) : name === "plus" ? (
        <>
          {line(0.2, 0.46, 0.6, 0.08)}
          {line(0.46, 0.2, 0.08, 0.6)}
        </>
      ) : name === "arrow" ? (
        <>
          {line(0.12, 0.46, 0.7, 0.07)}
          {line(0.57, 0.31, 0.3, 0.07, 45)}
          {line(0.57, 0.58, 0.3, 0.07, -45)}
        </>
      ) : name === "route" ? (
        <>
          {ring(0.05, 0.1, 0.3)}
          {ring(0.65, 0.6, 0.3)}
          {line(0.24, 0.5, 0.52, 0.07, 35)}
        </>
      ) : name === "calendar" ? (
        <>
          {
            <View
              style={{
                position: "absolute",
                left: size * 0.15,
                top: size * 0.2,
                width: size * 0.7,
                height: size * 0.65,
                borderWidth: 1.6,
                borderColor: color,
                borderRadius: 3,
              }}
            />
          }
          {line(0.15, 0.38, 0.7, 0.07)}
          {line(0.3, 0.07, 0.07, 0.26)}
          {line(0.65, 0.07, 0.07, 0.26)}
        </>
      ) : name === "person" ? (
        <>
          {ring(0.32, 0.08, 0.36)}
          <View
            style={{
              position: "absolute",
              left: size * 0.15,
              top: size * 0.58,
              width: size * 0.7,
              height: size * 0.35,
              borderWidth: 1.6,
              borderColor: color,
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
            }}
          />
        </>
      ) : name === "car" ? (
        <>
          <View
            style={{
              position: "absolute",
              left: size * 0.07,
              top: size * 0.4,
              width: size * 0.86,
              height: size * 0.38,
              borderWidth: 1.6,
              borderColor: color,
              borderRadius: 3,
            }}
          />
          <View
            style={{
              position: "absolute",
              left: size * 0.22,
              top: size * 0.16,
              width: size * 0.56,
              height: size * 0.36,
              borderWidth: 1.6,
              borderColor: color,
              borderRadius: 4,
            }}
          />
          {line(0.18, 0.8, 0.12, 0.12)}
          {line(0.7, 0.8, 0.12, 0.12)}
        </>
      ) : name === "ticket" ? (
        <>
          <View
            style={{
              position: "absolute",
              left: size * 0.08,
              top: size * 0.2,
              width: size * 0.84,
              height: size * 0.6,
              borderWidth: 1.6,
              borderColor: color,
              borderRadius: 4,
            }}
          />
          {line(0.64, 0.28, 0.06, 0.44)}
        </>
      ) : name === "check" ? (
        <>
          {line(0.15, 0.55, 0.3, 0.08, 45)}
          {line(0.34, 0.45, 0.55, 0.08, -45)}
        </>
      ) : name === "close" ? (
        <>
          {line(0.15, 0.46, 0.7, 0.07, 45)}
          {line(0.15, 0.46, 0.7, 0.07, -45)}
        </>
      ) : (
        <>
          {ring(0.1, 0.1, 0.8)}
          {line(0.46, 0.25, 0.07, 0.3)}
          {line(0.46, 0.52, 0.22, 0.07)}
        </>
      )}
    </View>
  );
}
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[s.row, { gap: 8 }]}>
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: c.green,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Icon name="route" size={24} color={c.lime} />
      </View>
      {!compact && (
        <Text style={[t["heading-5"], { letterSpacing: -1 }]}>
          ridealong<Text style={{ color: c.green }}>↗</Text>
        </Text>
      )}
    </View>
  );
}
export function Button({
  children,
  onPress,
  secondary = false,
  danger = false,
  disabled = false,
  loading = false,
  icon,
  style,
}: {
  children: React.ReactNode;
  onPress: () => void;
  secondary?: boolean;
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({
        pressed,
        hovered,
      }: {
        hovered?: boolean;
        pressed: boolean;
      }) => [
        {
          minHeight: 48,
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderRadius: 8,
          backgroundColor: danger ? "#F9EBE7" : secondary ? c.pale : c.green,
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          gap: 12,
          opacity: disabled ? 0.45 : pressed ? 0.75 : hovered ? 0.88 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      <Text
        style={[
          t["button-md"],
          { color: danger ? c.red : secondary ? c.green : "#fff" },
        ]}
      >
        {loading ? "Please wait…" : children}
      </Text>
      {icon && !loading && (
        <Icon name={icon} color={secondary ? c.green : "#fff"} />
      )}
    </Pressable>
  );
}
export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = "default",
  autoCapitalize = "sentences",
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: any;
  autoCapitalize?: any;
}) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        style={[s.input, focus && { borderColor: c.green }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
      />
    </View>
  );
}
export function Stepper({
  value,
  onChange,
  min = 1,
  max = 6,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <View style={[s.row, { gap: 16 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Remove one seat"
        disabled={value <= min}
        onPress={() => onChange(value - 1)}
        style={{
          width: 32,
          height: 32,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: c.line,
          borderRadius: 8,
          opacity: value <= min ? 0.35 : 1,
        }}
      >
        <Text style={t["title-3"]}>−</Text>
      </Pressable>
      <Text style={t["title-3"]}>{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add one seat"
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
        style={{
          width: 32,
          height: 32,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: c.line,
          borderRadius: 8,
          opacity: value >= max ? 0.35 : 1,
        }}
      >
        <Icon name="plus" size={16} />
      </Pressable>
    </View>
  );
}
export function StatusBadge({ status }: { status: string }) {
  const accepted = status === "ACCEPTED" || status === "OPEN",
    pending = status === "PENDING";
  return (
    <View
      style={{
        alignSelf: "flex-start",
        backgroundColor: accepted ? c.pale : pending ? "#FFF3D5" : "#F1F0ED",
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 99,
      }}
    >
      <Text
        style={[
          t["caption-3"],
          {
            letterSpacing: 0,
            color: accepted ? c.green : pending ? c.amber : c.muted,
          },
        ]}
      >
        {status.charAt(0) + status.slice(1).toLowerCase()}
      </Text>
    </View>
  );
}
export function ErrorBox({ message }: { message: string }) {
  return message ? (
    <Text accessibilityRole="alert" style={s.error}>
      {message}
    </Text>
  ) : null;
}
export function Empty({
  title,
  body,
  action,
  onPress,
}: {
  title: string;
  body: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View
      style={[s.card, { alignItems: "center", gap: 16, paddingVertical: 48 }]}
    >
      <View style={{ padding: 16, backgroundColor: c.pale, borderRadius: 99 }}>
        <Icon name="route" size={32} color={c.green} />
      </View>
      <Text style={[t["heading-5"], { textAlign: "center" }]}>{title}</Text>
      <Text style={[t["body-6"], { textAlign: "center", maxWidth: 380 }]}>
        {body}
      </Text>
      {action && onPress && (
        <Button secondary onPress={onPress}>
          {action}
        </Button>
      )}
    </View>
  );
}
export function Loading() {
  return (
    <View accessibilityLabel="Loading" style={{ gap: 16 }}>
      {[0, 1, 2].map((n) => (
        <View
          key={n}
          style={[
            s.card,
            { height: 112, backgroundColor: "#EAEDE5", opacity: 1 - n * 0.2 },
          ]}
        />
      ))}
    </View>
  );
}
export function Confirm({
  visible,
  title,
  body,
  onClose,
  onConfirm,
  busy = false,
}: {
  visible: boolean;
  title: string;
  body: string;
  onClose: () => void;
  onConfirm: () => void;
  busy?: boolean;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "#00000066",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <View
          accessibilityViewIsModal
          style={[
            s.card,
            { maxWidth: 440, width: "100%", alignSelf: "center", gap: 24 },
          ]}
        >
          <Text style={t["heading-5"]}>{title}</Text>
          <Text style={t["body-3"]}>{body}</Text>
          <View style={[s.row, { gap: 12 }]}>
            <Button secondary onPress={onClose} style={{ flex: 1 }}>
              Keep it
            </Button>
            <Button
              danger
              onPress={onConfirm}
              loading={busy}
              style={{ flex: 1 }}
            >
              Cancel ride
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}
export function ScreenHeading({
  eyebrow,
  title,
  body,
  back,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  back?: () => void;
}) {
  return (
    <View style={{ gap: 12 }}>
      {back && (
        <Pressable accessibilityRole="button" onPress={back}>
          <Text style={[t["body-6"], { color: c.green }]}>← Back</Text>
        </Pressable>
      )}
      {eyebrow && <Text style={t["caption-3"]}>{eyebrow}</Text>}
      <Text style={t["heading-3"]}>{title}</Text>
      {body && <Text style={t["body-3"]}>{body}</Text>}
    </View>
  );
}
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 99,
        backgroundColor: c.pale,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={[t["title-3"], { color: c.green }]}>
        {name
          .split(" ")
          .map((x) => x[0])
          .slice(0, 2)
          .join("")}
      </Text>
    </View>
  );
}
