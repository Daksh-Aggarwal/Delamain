import React, { useState } from "react";
import { View, Text, Pressable, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { colors as c, type as t, shared as s, localDate, shadows } from "../theme";
import { Icon } from "./UI";

export default function DateField({
  value,
  onChange,
  time = false,
  label = "Departure date",
}: {
  value: string;
  onChange: (v: string) => void;
  time?: boolean;
  label?: string;
}) {
  const [show, setShow] = useState(false);
  const [mode, setMode] = useState<"date" | "time">("date");

  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      {Platform.OS === "web" ? (
        <View
          style={[
            s.row,
            {
              borderWidth: 1,
              borderColor: c.line,
              borderRadius: 10,
              backgroundColor: c.surface,
              paddingHorizontal: 12,
              minHeight: 46,
              gap: 10,
              ...shadows.sm,
            },
          ]}
        >
          <Icon name="calendar" size={18} color={c.green} />
          {React.createElement("input", {
            type: time ? "datetime-local" : "date",
            value,
            min: time ? `${localDate(new Date())}T00:00` : localDate(new Date()),
            "aria-label": label,
            onChange: (e: any) => onChange(e.target.value),
            style: {
              fontFamily: "inherit",
              fontSize: 14,
              lineHeight: "22px",
              minHeight: 44,
              padding: "8px 0",
              border: "none",
              color: c.ink,
              background: "transparent",
              boxSizing: "border-box",
              width: "100%",
              outline: "none",
              cursor: "pointer",
            },
          })}
        </View>
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMode("date");
              setShow(true);
            }}
            style={[s.input, s.row, { gap: 10, minHeight: 46, ...shadows.sm }]}
          >
            <Icon name="calendar" size={18} color={c.green} />
            <Text style={[t["body-3"], { flex: 1 }]}>
              {new Date(
                time ? value : value + "T12:00:00",
              ).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
              {time
                ? " · " +
                  new Date(value).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </Text>
          </Pressable>
          {show && (
            <DateTimePicker
              value={new Date(time ? value : value + "T12:00:00")}
              mode={mode}
              minimumDate={mode === "date" ? new Date() : undefined}
              onChange={(event, d) => {
                setShow(false);
                if (!d || event.type === "dismissed") return;
                const original = new Date(time ? value : value + "T12:00:00");
                if (mode === "date") {
                  original.setFullYear(
                    d.getFullYear(),
                    d.getMonth(),
                    d.getDate(),
                  );
                  if (time) {
                    onChange(
                      `${localDate(original)}T${String(original.getHours()).padStart(2, "0")}:${String(original.getMinutes()).padStart(2, "0")}`,
                    );
                    setTimeout(() => {
                      setMode("time");
                      setShow(true);
                    }, 200);
                  } else onChange(localDate(original));
                } else {
                  original.setHours(d.getHours(), d.getMinutes());
                  onChange(
                    `${localDate(original)}T${String(original.getHours()).padStart(2, "0")}:${String(original.getMinutes()).padStart(2, "0")}`,
                  );
                }
              }}
            />
          )}
        </>
      )}
    </View>
  );
}
