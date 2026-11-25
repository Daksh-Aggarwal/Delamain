import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  ViewStyle,
  Modal,
  Platform,
  Animated,
  ActivityIndicator,
} from "react-native";
import { colors as c, type as t, shared as s, shadows } from "../theme";

export function Icon({
  name,
  size = 20,
  color = c.ink,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  if (Platform.OS === "web") {
    const paths: Record<string, React.ReactNode> = {
      search: (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </>
      ),
      plus: <path d="M12 5v14M5 12h14" />,
      arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
      "arrow-left": <path d="m11 18-6-6 6-6M5 12h14" />,
      route: (
        <>
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="6" r="3" />
          <path d="M9 18h3a6 6 0 0 0 6-6V9" />
        </>
      ),
      calendar: (
        <>
          <rect width="18" height="18" x="3" y="4" rx="3" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </>
      ),
      person: (
        <>
          <circle cx="12" cy="7" r="4" />
          <path d="M5.5 21a6.5 6.5 0 0 1 13 0" />
        </>
      ),
      car: (
        <>
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H7c-.6 0-1.1.3-1.5.7L3.4 10s-1.9.4-2.4 1.1C.4 11.6 0 12.3 0 13v3c0 .6.4 1 1 1h2" />
          <circle cx="7" cy="17" r="2" />
          <circle cx="17" cy="17" r="2" />
        </>
      ),
      ticket: (
        <>
          <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
          <path d="M13 5v2M13 11v2M13 17v2" />
        </>
      ),
      check: <path d="M20 6 9 17l-5-5" />,
      close: <path d="M18 6 6 18M6 6l12 12" />,
      shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
      clock: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      ),
      "map-pin": (
        <>
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </>
      ),
      swap: (
        <>
          <path d="m7 15-4-4 4-4M3 11h14M17 9l4 4-4 4M21 13H7" />
        </>
      ),
      alert: (
        <>
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <path d="M12 9v4M12 17h.01" />
        </>
      ),
      sparkles: (
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
      ),
      star: (
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      ),
      "star-filled": (
        <polygon
          points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
          fill={color}
        />
      ),
      snowflake: (
        <>
          <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07" />
        </>
      ),
      music: (
        <>
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </>
      ),
      "no-smoking": (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m5 5 14 14" />
          <path d="M8 12h8" />
        </>
      ),
      paw: (
        <>
          <circle cx="11" cy="4" r="2" />
          <circle cx="18" cy="8" r="2" />
          <circle cx="4" cy="8" r="2" />
          <path d="M12 11c-3.5 0-6 2.5-6 5.5 0 1.7 1.3 2.5 3 2.5 1.2 0 2-.5 3-.5s1.8.5 3 .5c1.7 0 3-.8 3-2.5 0-3-2.5-5.5-6-5.5Z" />
        </>
      ),
      luggage: (
        <>
          <rect width="16" height="13" x="4" y="7" rx="2" />
          <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
        </>
      ),
      leaf: (
        <>
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </>
      ),
      share: (
        <>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
        </>
      ),
      info: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4M12 8h.01" />
        </>
      ),
      heart: (
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      ),
      users: (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      ),
    };

    const content = paths[name] || paths.route;
    return (
      <View
        accessibilityElementsHidden
        style={{
          width: size,
          height: size,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {React.createElement(
          "svg",
          {
            width: size,
            height: size,
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: color,
            strokeWidth: "2.1",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            style: { display: "block" },
          },
          content,
        )}
      </View>
    );
  }

  // Native fallback geometry
  const line = (x: number, y: number, w: number, h: number, rotate = 0) => (
    <View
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
  const ring = (x: number, y: number, r: number) => (
    <View
      style={{
        position: "absolute",
        left: x * size,
        top: y * size,
        width: r * size,
        height: r * size,
        borderWidth: 1.8,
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
          {line(0.6, 0.7, 0.34, 0.08, 45)}
        </>
      ) : name === "plus" ? (
        <>
          {line(0.2, 0.46, 0.6, 0.08)}
          {line(0.46, 0.2, 0.08, 0.6)}
        </>
      ) : name === "arrow" ? (
        <>
          {line(0.15, 0.46, 0.65, 0.08)}
          {line(0.55, 0.32, 0.3, 0.08, 45)}
          {line(0.55, 0.6, 0.3, 0.08, -45)}
        </>
      ) : name === "check" ? (
        <>
          {line(0.15, 0.55, 0.3, 0.09, 45)}
          {line(0.34, 0.45, 0.55, 0.09, -45)}
        </>
      ) : name === "close" ? (
        <>
          {line(0.18, 0.46, 0.64, 0.08, 45)}
          {line(0.18, 0.46, 0.64, 0.08, -45)}
        </>
      ) : (
        <>
          {ring(0.1, 0.1, 0.32)}
          {ring(0.58, 0.58, 0.32)}
          {line(0.26, 0.48, 0.48, 0.08, 38)}
        </>
      )}
    </View>
  );
}

export function Brand({
  compact = false,
  subtitle = "Carpool",
}: {
  compact?: boolean;
  subtitle?: string;
}) {
  return (
    <View style={[s.row, { gap: 10 }]}>
      <View
        style={{
          width: compact ? 34 : 38,
          height: compact ? 34 : 38,
          borderRadius: 10,
          backgroundColor: c.green,
          justifyContent: "center",
          alignItems: "center",
          ...shadows.sm,
        }}
      >
        <Icon name="route" size={compact ? 18 : 22} color={c.lime} />
      </View>
      {!compact && (
        <View style={{ gap: 0 }}>
          <Text
            style={[
              t["heading-5"],
              { fontWeight: "800", letterSpacing: -0.6, color: c.ink },
            ]}
          >
            Blah Blah
          </Text>
          {subtitle ? (
            <Text
              style={[
                t["caption-5"],
                { color: c.muted, fontSize: 11, fontWeight: "500" },
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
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
  iconPosition = "right",
  style,
  size = "md",
}: {
  children: React.ReactNode;
  onPress: () => void;
  secondary?: boolean;
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  iconPosition?: "left" | "right";
  style?: ViewStyle;
  size?: "sm" | "md" | "lg";
}) {
  const height = size === "sm" ? 38 : size === "lg" ? 52 : 46;
  const paddingH = size === "sm" ? 14 : size === "lg" ? 22 : 18;
  const fontSize = size === "sm" ? 13 : size === "lg" ? 16 : 15;

  const bg = danger
    ? secondary
      ? c.redPale
      : c.red
    : secondary
      ? c.pale
      : c.green;

  const textColor = danger
    ? secondary
      ? c.red
      : "#FFFFFF"
    : secondary
      ? c.green
      : "#FFFFFF";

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
          minHeight: height,
          paddingVertical: 8,
          paddingHorizontal: paddingH,
          borderRadius: 10,
          backgroundColor: bg,
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          gap: 10,
          opacity: disabled ? 0.45 : pressed ? 0.8 : hovered ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
          borderWidth: secondary ? 1 : 0,
          borderColor: danger ? "#FECACA" : secondary ? "#D1FAE5" : "transparent",
          ...(!secondary && !danger && !disabled ? shadows.sm : {}),
        },
        Platform.OS === "web"
          ? ({
              transition: "all 0.18s cubic-bezier(0.16, 1, 0.3, 1)",
              cursor: disabled ? "not-allowed" : "pointer",
            } as any)
          : {},
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={textColor}
          style={{ marginRight: 6 }}
        />
      ) : icon && iconPosition === "left" ? (
        <Icon name={icon} size={18} color={textColor} />
      ) : null}

      <Text
        style={[
          t["button-md"],
          { color: textColor, fontSize, fontWeight: "600" },
        ]}
      >
        {loading ? "Please wait…" : children}
      </Text>

      {!loading && icon && iconPosition === "right" && (
        <Icon name={icon} size={18} color={textColor} />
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
  icon,
  multiline = false,
  numberOfLines,
  style,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: any;
  autoCapitalize?: any;
  icon?: string;
  multiline?: boolean;
  numberOfLines?: number;
  style?: any;
}) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <View
        style={[
          s.input,
          s.row,
          {
            paddingHorizontal: 12,
            paddingVertical: 0,
            gap: 10,
            borderColor: focus ? c.green : c.line,
            backgroundColor: focus ? "#FFFFFF" : c.surface,
            borderWidth: focus ? 1.5 : 1,
            ...shadows.sm,
          },
        ]}
      >
        {icon && (
          <Icon name={icon} size={18} color={focus ? c.green : c.muted} />
        )}
        <TextInput
          accessibilityLabel={label}
          style={[
            t["body-3"],
            {
              flex: 1,
              minHeight: multiline ? 72 : 44,
              paddingVertical: 10,
              color: c.ink,
              outlineStyle: "none",
            } as any,
            style,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={c.mutedLight}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
        />
      </View>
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
    <View
      style={[
        s.row,
        {
          gap: 12,
          backgroundColor: c.bg,
          padding: 4,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: c.line,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Remove one seat"
        disabled={value <= min}
        onPress={() => onChange(value - 1)}
        style={({ pressed, hovered }: any) => ({
          width: 34,
          height: 34,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: value <= min ? "transparent" : c.surface,
          borderRadius: 8,
          borderWidth: value <= min ? 0 : 1,
          borderColor: c.line,
          opacity: value <= min ? 0.3 : pressed ? 0.7 : hovered ? 0.9 : 1,
          ...shadows.sm,
        })}
      >
        <Text style={[t["title-3"], { fontSize: 18, lineHeight: 20 }]}>−</Text>
      </Pressable>
      <View
        style={{
          minWidth: 28,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={[
            t["title-3"],
            { fontSize: 16, fontWeight: "700", color: c.ink },
          ]}
        >
          {value}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add one seat"
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
        style={({ pressed, hovered }: any) => ({
          width: 34,
          height: 34,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: value >= max ? "transparent" : c.surface,
          borderRadius: 8,
          borderWidth: value >= max ? 0 : 1,
          borderColor: c.line,
          opacity: value >= max ? 0.3 : pressed ? 0.7 : hovered ? 0.9 : 1,
          ...shadows.sm,
        })}
      >
        <Icon name="plus" size={16} color={c.ink} />
      </Pressable>
    </View>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const norm = (status || "").toUpperCase();
  const enRoute = norm === "EN_ROUTE";
  const completed = norm === "COMPLETED";
  const accepted = norm === "ACCEPTED" || norm === "OPEN";
  const pending = norm === "PENDING";

  let bg = c.bgSubtle;
  let fg = c.muted;
  let dotColor = c.mutedLight;
  let borderColor = c.line;
  let label = norm.replace("_", " ").toLowerCase();

  if (enRoute) {
    bg = "#E0F2FE";
    fg = "#0369A1";
    dotColor = "#0284C7";
    borderColor = "#BAE6FD";
    label = "En Route";
  } else if (completed) {
    bg = "#ECFDF5";
    fg = "#047857";
    dotColor = "#10B981";
    borderColor = "#A7F3D0";
    label = "Completed";
  } else if (accepted) {
    bg = c.pale;
    fg = c.greenMid;
    dotColor = c.greenBright;
    borderColor = "#D1FAE5";
    label = norm === "OPEN" ? "Open" : "Accepted";
  } else if (pending) {
    bg = c.amberPale;
    fg = c.amber;
    dotColor = c.amber;
    borderColor = "#FDE68A";
    label = "Pending";
  } else {
    label = norm.charAt(0) + norm.slice(1).toLowerCase();
  }

  return (
    <View
      style={[
        s.row,
        {
          alignSelf: "flex-start",
          backgroundColor: bg,
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 99,
          gap: 6,
          borderWidth: 1,
          borderColor,
        },
      ]}
    >
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 99,
          backgroundColor: dotColor,
        }}
      />
      <Text
        style={[
          t["caption-3"],
          {
            color: fg,
            textTransform: "capitalize",
            letterSpacing: 0.2,
            fontSize: 12,
            fontWeight: "600",
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function RatingBadge({
  rating,
  count,
}: {
  rating?: number;
  count?: number;
}) {
  if (!rating || rating === 0) {
    return (
      <View
        style={[
          s.row,
          {
            backgroundColor: c.bgSubtle,
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 6,
            gap: 4,
            alignSelf: "flex-start",
          },
        ]}
      >
        <Icon name="star" size={12} color={c.muted} />
        <Text style={{ fontSize: 11, fontWeight: "600", color: c.muted }}>
          New
        </Text>
      </View>
    );
  }
  return (
    <View
      style={[
        s.row,
        {
          backgroundColor: "#FEF3C7",
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 6,
          gap: 4,
          alignSelf: "flex-start",
        },
      ]}
    >
      <Icon name="star-filled" size={12} color="#D97706" />
      <Text style={{ fontSize: 12, fontWeight: "700", color: "#B45309" }}>
        {rating.toFixed(1)}
      </Text>
      {count !== undefined && count > 0 && (
        <Text style={{ fontSize: 11, color: "#92400E" }}>({count})</Text>
      )}
    </View>
  );
}

export function WomenOnlyBadge() {
  return (
    <View
      style={[
        s.row,
        {
          backgroundColor: "#FDF2F8",
          borderColor: "#FBCFE8",
          borderWidth: 1,
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 6,
          gap: 5,
          alignSelf: "flex-start",
        },
      ]}
    >
      <Icon name="heart" size={12} color="#DB2777" />
      <Text style={{ fontSize: 11, fontWeight: "600", color: "#BE185D" }}>
        Ladies only
      </Text>
    </View>
  );
}

export function EcoBadge({ kg }: { kg: number }) {
  if (!kg || kg <= 0) return null;
  return (
    <View
      style={[
        s.row,
        {
          backgroundColor: "#F0FDF4",
          borderColor: "#BBF7D0",
          borderWidth: 1,
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 6,
          gap: 5,
          alignSelf: "flex-start",
        },
      ]}
    >
      <Icon name="leaf" size={12} color="#15803D" />
      <Text style={{ fontSize: 11, fontWeight: "600", color: "#166534" }}>
        {kg.toFixed(1)} kg CO₂ saved
      </Text>
    </View>
  );
}

export function AmenityChip({
  label,
  icon,
}: {
  label: string;
  icon?: string;
}) {
  return (
    <View
      style={[
        s.row,
        {
          backgroundColor: c.bgSubtle,
          borderColor: c.line,
          borderWidth: 1,
          paddingHorizontal: 8,
          paddingVertical: 3,
          borderRadius: 6,
          gap: 5,
          alignSelf: "flex-start",
        },
      ]}
    >
      {icon && <Icon name={icon} size={13} color={c.inkSecondary} />}
      <Text style={{ fontSize: 11, fontWeight: "500", color: c.inkSecondary }}>
        {label}
      </Text>
    </View>
  );
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <View
      accessibilityRole="alert"
      style={[
        s.row,
        s.error,
        {
          gap: 10,
          alignItems: "flex-start",
        },
      ]}
    >
      <Icon name="alert" size={18} color={c.red} />
      <Text
        style={[t["body-6"], { color: c.red, flex: 1, fontWeight: "500" }]}
      >
        {message}
      </Text>
    </View>
  );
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
      style={[
        s.card,
        {
          alignItems: "center",
          gap: 16,
          paddingVertical: 52,
          paddingHorizontal: 24,
          borderRadius: 20,
        },
      ]}
    >
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: c.pale,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: "#D1FAE5",
          ...shadows.sm,
        }}
      >
        <Icon name="route" size={30} color={c.green} />
      </View>
      <View style={{ gap: 6, alignItems: "center" }}>
        <Text
          style={[t["heading-5"], { textAlign: "center", fontWeight: "700" }]}
        >
          {title}
        </Text>
        <Text
          style={[
            t["body-6"],
            { textAlign: "center", maxWidth: 420, color: c.muted },
          ]}
        >
          {body}
        </Text>
      </View>
      {action && onPress && (
        <Button secondary onPress={onPress} style={{ marginTop: 8 }}>
          {action}
        </Button>
      )}
    </View>
  );
}

export function Loading() {
  const [pulse] = useState(() => new Animated.Value(0.4));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.85,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.4,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View accessibilityLabel="Loading" style={{ gap: 16 }}>
      {[0, 1, 2].map((n) => (
        <Animated.View
          key={n}
          style={[
            s.card,
            {
              height: 120,
              backgroundColor: c.surface,
              opacity: pulse,
              borderColor: c.line,
            },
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
          backgroundColor: "rgba(15, 23, 42, 0.45)",
          justifyContent: "center",
          padding: 24,
          backdropFilter: Platform.OS === "web" ? "blur(4px)" : undefined,
        } as any}
      >
        <View
          accessibilityViewIsModal
          style={[
            s.card,
            shadows.lg,
            {
              maxWidth: 440,
              width: "100%",
              alignSelf: "center",
              gap: 20,
              padding: 24,
              borderRadius: 20,
            },
          ]}
        >
          <View style={{ gap: 8 }}>
            <Text style={[t["heading-5"], { fontWeight: "700" }]}>{title}</Text>
            <Text style={[t["body-3"], { color: c.muted }]}>{body}</Text>
          </View>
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
              Confirm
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
    <View style={{ gap: 8, marginBottom: 4 }}>
      {back && (
        <Pressable
          accessibilityRole="button"
          onPress={back}
          style={({ hovered }: any) => [
            s.row,
            {
              alignSelf: "flex-start",
              gap: 6,
              paddingVertical: 4,
              paddingHorizontal: 8,
              borderRadius: 6,
              backgroundColor: hovered ? c.pale : "transparent",
            },
          ]}
        >
          <Icon name="arrow-left" size={16} color={c.green} />
          <Text style={[t["body-6"], { color: c.green, fontWeight: "600" }]}>
            Back
          </Text>
        </Pressable>
      )}
      {eyebrow && (
        <Text style={[t["caption-3"], { color: c.greenMid, letterSpacing: 1 }]}>
          {eyebrow}
        </Text>
      )}
      <Text style={[t["heading-3"], { color: c.ink, fontWeight: "800" }]}>
        {title}
      </Text>
      {body && (
        <Text style={[t["body-3"], { color: c.muted, maxWidth: 600 }]}>
          {body}
        </Text>
      )}
    </View>
  );
}

export function Avatar({
  name,
  size = 42,
}: {
  name: string;
  size?: number;
}) {
  const initials = (name || "U")
    .trim()
    .split(/\s+/)
    .map((x) => x[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 99,
        backgroundColor: c.pale,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: "#D1FAE5",
        ...shadows.sm,
      }}
    >
      <Text
        style={[
          t["title-3"],
          {
            color: c.green,
            fontWeight: "700",
            fontSize: Math.max(12, Math.floor(size * 0.38)),
          },
        ]}
      >
        {initials}
      </Text>
    </View>
  );
}

export function VerifiedBadge({
  label = "Verified Driver",
}: {
  label?: string;
}) {
  return (
    <View
      style={[
        s.row,
        {
          backgroundColor: c.pale,
          borderColor: "#A7F3D0",
          borderWidth: 1,
          borderRadius: 99,
          paddingHorizontal: 8,
          paddingVertical: 2,
          gap: 4,
          alignSelf: "flex-start",
        },
      ]}
    >
      <Icon name="check" size={12} color={c.greenMid} />
      <Text
        style={[
          t["caption-5"],
          {
            color: c.green,
            fontSize: 11,
            fontWeight: "600",
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function FadeInView({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: ViewStyle;
}) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(8));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY, delay]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
