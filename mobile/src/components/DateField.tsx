import React, { useState } from "react";
import { View, Text, Pressable, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { colors as c, type as t, shared as s, localDate } from "../theme";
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
    <View style={{ gap: 8 }}>
      <Text style={s.label}>{label}</Text>
      {Platform.OS === "web" ? (
        React.createElement("input", {
          type: time ? "datetime-local" : "date",
          value,
          min: time ? `${localDate(new Date())}T00:00` : localDate(new Date()),
          "aria-label": label,
          onChange: (e: any) => onChange(e.target.value),
          style: {
            fontFamily: "inherit",
            fontSize: 16,
            lineHeight: "24px",
            minHeight: 48,
            padding: "12px 16px",
            border: "1px solid " + c.line,
            borderRadius: 8,
            color: c.ink,
            background: "white",
            boxSizing: "border-box",
            width: "100%",
          },
        })
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMode("date");
              setShow(true);
            }}
            style={[s.input, s.row, { gap: 12 }]}
          >
            <Icon name="calendar" />
            <Text style={t["body-3"]}>
              {new Date(
                time ? value : value + "T12:00:00",
              ).toLocaleDateString()}
              {time
                ? " · " +
                  new Date(value).toLocaleTimeString([], {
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
