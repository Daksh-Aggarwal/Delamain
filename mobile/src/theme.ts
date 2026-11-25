import { StyleSheet, Platform, useWindowDimensions } from "react-native";

export const colors = {
  bg: "#F8FAF8",
  bgSubtle: "#F1F5F2",
  surface: "#FFFFFF",
  surfaceSubtle: "#FAFCFA",
  ink: "#0F172A",
  inkSecondary: "#334155",
  muted: "#64748B",
  mutedLight: "#94A3B8",
  green: "#0E4D34",
  greenMid: "#15803D",
  greenBright: "#10B981",
  lime: "#86EFAC",
  pale: "#EDF9F0",
  paleHover: "#E2F4E7",
  line: "#E2E8F0",
  lineLight: "#F1F5F9",
  amber: "#B45309",
  amberPale: "#FEF3C7",
  red: "#DC2626",
  redPale: "#FEE2E2",
  blue: "#2563EB",
  bluePale: "#EFF6FF",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  section: 40,
  page: 48,
};

export const shadows = {
  sm: Platform.select({
    web: {
      boxShadow: "0 1px 2px 0 rgba(15, 23, 42, 0.05)",
    } as any,
    default: {
      shadowColor: "#0F172A",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 2,
      elevation: 1,
    },
  }),
  md: Platform.select({
    web: {
      boxShadow:
        "0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.05)",
    } as any,
    default: {
      shadowColor: "#0F172A",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.07,
      shadowRadius: 6,
      elevation: 3,
    },
  }),
  lg: Platform.select({
    web: {
      boxShadow:
        "0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04)",
    } as any,
    default: {
      shadowColor: "#0F172A",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.09,
      shadowRadius: 12,
      elevation: 5,
    },
  }),
};

const font =
  Platform.OS === "web"
    ? "Manrope, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    : undefined;

export const type = StyleSheet.create({
  "heading-1": {
    fontFamily: font,
    fontSize: 48,
    lineHeight: 52,
    fontWeight: "700",
    letterSpacing: -1.5,
    color: colors.ink,
  },
  "heading-2": {
    fontFamily: font,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: "700",
    letterSpacing: -1,
    color: colors.ink,
  },
  "heading-3": {
    fontFamily: font,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    letterSpacing: -0.6,
    color: colors.ink,
  },
  "heading-5": {
    fontFamily: font,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
    letterSpacing: -0.4,
    color: colors.ink,
  },
  "heading-6": {
    fontFamily: font,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "600",
    letterSpacing: -0.2,
    color: colors.ink,
  },
  "title-3": {
    fontFamily: font,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
    color: colors.ink,
  },
  "body-3": {
    fontFamily: font,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "400",
    color: colors.inkSecondary,
  },
  "body-6": {
    fontFamily: font,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "400",
    color: colors.muted,
  },
  "button-md": {
    fontFamily: font,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
  },
  "caption-3": {
    fontFamily: font,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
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
    padding: 20,
    ...shadows.sm,
  },
  input: {
    ...type["body-3"],
    minHeight: 46,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: colors.ink,
  },
  label: { ...type["caption-3"], marginBottom: 2 },
  page: {
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
    padding: 24,
    gap: 24,
  },
  error: {
    ...type["body-6"],
    color: colors.red,
    backgroundColor: colors.redPale,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
});

export const BREAKPOINTS = {
  mobile: 640,
  tablet: 1024,
  desktop: 1280,
};

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isDesktop = width >= 1024;
  const contentPadding = isMobile ? 16 : isTablet ? 24 : 32;

  return {
    width,
    height,
    isMobile,
    isTablet,
    isDesktop,
    contentPadding,
  };
}

export const money = (n: number) =>
  `₹${Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export const short = (s: string) => s.split(",")[0].trim();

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
