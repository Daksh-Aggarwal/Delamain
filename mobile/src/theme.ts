import { StyleSheet, Platform } from "react-native";
export const colors = {
  bg: "#F6F6F0",
  surface: "#FFFFFF",
  ink: "#252D28",
  muted: "#69736B",
  green: "#315C43",
  lime: "#D8EDAE",
  pale: "#EDF2E9",
  line: "#E2E6DC",
  amber: "#8E651B",
  red: "#AF4740",
};
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  section: 48,
  page: 64,
};
const font =
  Platform.OS === "web" ? "Manrope, system-ui, sans-serif" : undefined;
export const type = StyleSheet.create({
  "heading-1": {
    fontFamily: font,
    fontSize: 60,
    lineHeight: 60,
    fontWeight: "600",
    letterSpacing: -2.4,
    color: colors.ink,
  },
  "heading-2": {
    fontFamily: font,
    fontSize: 48,
    lineHeight: 48,
    fontWeight: "600",
    letterSpacing: -1.8,
    color: colors.ink,
  },
  "heading-3": {
    fontFamily: font,
    fontSize: 36,
    lineHeight: 40,
    fontWeight: "600",
    letterSpacing: -1,
    color: colors.ink,
  },
  "heading-5": {
    fontFamily: font,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "600",
    letterSpacing: -0.6,
    color: colors.ink,
  },
  "heading-6": {
    fontFamily: font,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600",
    color: colors.ink,
  },
  "title-3": {
    fontFamily: font,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500",
    color: colors.ink,
  },
  "body-3": {
    fontFamily: font,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400",
    color: colors.ink,
  },
  "body-6": {
    fontFamily: font,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400",
    color: colors.muted,
  },
  "button-md": {
    fontFamily: font,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600",
  },
  "caption-3": {
    fontFamily: font,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
    letterSpacing: 1,
    color: colors.muted,
  },
  "caption-5": {
    fontFamily: font,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "400",
    color: colors.muted,
  },
});
export const shared = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderColor: colors.line,
    borderWidth: 1,
    padding: 24,
  },
  input: {
    ...type["body-3"],
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  label: { ...type["caption-3"], marginBottom: 0 },
  page: {
    width: "100%",
    maxWidth: 1440,
    alignSelf: "center",
    padding: 32,
    gap: 32,
  },
  error: {
    ...type["body-6"],
    color: colors.red,
    backgroundColor: "#FCF0ED",
    padding: 12,
    borderRadius: 8,
  },
});
export const money = (n: number) =>
  `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
export const short = (s: string) => s.split(",")[0];
export const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return localDate(d);
};
export const localDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const dateLabel = (s: string) =>
  new Date(s).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    weekday: "short",
  });
export const timeLabel = (s: string) =>
  new Date(s).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
