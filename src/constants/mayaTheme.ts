/**
 * Aurora Midnight theme for the whole app (main app and admin dashboard). The names still say
 * "Maya" (the earlier look) so no screen had to change; the values follow AURORA_MIDNIGHT_DESIGN_SYSTEM.md.
 *
 * Earlier Maya notes:
 *
 * Every screen uses the visual language of maya.net: deep navy (#171A2B) for text and the
 * solid buttons, sky blue (#6C63FF / #5145CD) for icons, tabs, links and active states,
 * Maya pink (#F472B6) for prices, favourites and badges, the pale blue (#ECEBFF), pink
 * (#FFD5EE) and mint (#D8FFF2) bands for soft fills, green (#12B886) for success, flat
 * white cards with pale-blue hairlines and 12px corners, DM Sans for text and a heavy
 * condensed display face for big headings. No neutral greys.
 *
 * Fonts: DM Sans and Anton are SIL Open Font License fonts (see assets/fonts/maya).
 * Maya's own heading face (JuturuBlaarr) is not openly licensed, so Anton, the closest
 * open condensed display face to its Impact fallback, stands in for it. Bangla text
 * still renders with Hind Siliguri because neither face has Bengali glyphs.
 */
import type { ThemeColors } from "@/constants/theme";

export const MayaPalette = {
  ink: "#171A2B", // Maya navy: headings, body text, dark buttons
  inkSoft: "#4A5568", // navy-tinted secondary text
  sky: "#6C63FF", // Maya sky blue: icons, highlights, tags, bands
  skyStrong: "#5145CD", // Maya link blue: active states, tabs, links, accent fills
  skySoft: "#ECEBFF", // Maya pale blue band
  skyMist: "#F0F2F8", // lightest step of the pale blue band, page background
  pink: "#F472B6", // Maya pink: prices, favourites, badges
  pinkSoft: "#FFD5EE", // Maya pink band
  green: "#12B886", // Maya "supported" green
  greenBright: "#00CC58",
  mint: "#D8FFF2", // Maya mint band
  mintStrong: "#B0FFE2",
  violet: "#5145CD",
  lavender: "#F2F2FF",
  amber: "#B25E09",
  red: "#E5485D",
  line: "#E3E6EF", // pale-blue hairline instead of grey
  surface: "#F0F2F8",
  surface2: "#ECEBFF",
  white: "#FFFFFF",
};

/**
 * Maya colours for the whole app. Colour comes from Maya's own bands and accents: sky blue for
 * active states, icons and accents, navy for text and solid buttons, pink for prices and favourites, pale blue,
 * pink and mint bands for soft fills. No neutral greys.
 */
export const MayaColors: { light: ThemeColors; dark: ThemeColors } = {
  // Aurora Midnight, light theme (the default): white surfaces, ink text, deep-indigo primary,
  // thin #E3E6EF borders instead of shadows.
  light: {
    primary: "#5145CD",
    primaryTint: "#6C63FF",
    primaryDark: "#171A2B",
    primarySoft: "#ECEBFF",
    accent: "#F472B6",
    accentSoft: "#FDE7F3",
    text: "#171A2B",
    textSecondary: "#626A7D",
    textTertiary: "#7C8497",
    buttonText: "#FFFFFF",
    tabIconDefault: "#626A7D",
    tabIconSelected: "#5145CD",
    link: "#5B63E6",
    backgroundRoot: "#FFFFFF",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#F1F2F8",
    backgroundTertiary: "#E5E8F1",
    white: "#FFFFFF",
    overlay: "rgba(23, 26, 43, 0.45)",
    inputBorder: "#C8CDDA",
    inputBackground: "#FFFFFF",
    gradientStart: "#6C63FF",
    gradientEnd: "#8B5CF6",
    card: "#FFFFFF",
    cardBorder: "#E3E6EF",
    cardText: "#171A2B",
    surface: "#FFFFFF",
    surfaceSecondary: "#F0F2F8",
    divider: "#E3E6EF",
    border: "#E3E6EF",
    iconDefault: "#171A2B",
    iconSecondary: "#626A7D",
    success: "#12B886",
    error: "#E5485D",
    warning: "#9A6500",
    info: "#22C7D6",
    shadow: "rgba(23, 26, 43, 0.06)",
  },
  // Aurora Midnight, dark theme: deep blue-black (#0B1020) page, #131B2E cards, violet primary.
  dark: {
    primary: "#6C63FF",
    primaryTint: "#8B85FF",
    primaryDark: "#5145CD",
    primarySoft: "#29245F",
    accent: "#F472B6",
    accentSoft: "#3D1631",
    text: "#F6F5FF",
    textSecondary: "#AAB3C7",
    textTertiary: "#8790A6",
    buttonText: "#FFFFFF",
    tabIconDefault: "#AAB3C7",
    tabIconSelected: "#8B85FF",
    link: "#9C97FF",
    backgroundRoot: "#0B1020",
    backgroundDefault: "#131B2E",
    backgroundSecondary: "#171A2B",
    backgroundTertiary: "#26324B",
    white: "#131B2E",
    overlay: "rgba(3, 5, 12, 0.75)",
    inputBorder: "#3B4660",
    inputBackground: "#101729",
    gradientStart: "#6C63FF",
    gradientEnd: "#8B5CF6",
    card: "#131B2E",
    cardBorder: "#252F47",
    cardText: "#F6F5FF",
    surface: "#171A2B",
    surfaceSecondary: "#101729",
    divider: "#252F47",
    border: "#252F47",
    iconDefault: "#F6F5FF",
    iconSecondary: "#AAB3C7",
    success: "#12B886",
    error: "#FF7185",
    warning: "#F5A524",
    info: "#22C7D6",
    shadow: "rgba(0, 0, 0, 0.6)",
  },
};

export const MayaFontFamily = {
  regular: "DMSans_400Regular",
  medium: "DMSans_500Medium",
  semibold: "DMSans_600SemiBold",
  bold: "DMSans_700Bold",
  extrabold: "DMSans_800ExtraBold",
  display: "Anton_400Regular",
};

/**
 * The one page-title style for the whole app, copied from the Market title:
 * Anton (Maya's display face) in English; Anton has no Bengali glyphs, so Bangla uses Hind Siliguri Bold.
 * "tab" = the five main tabs (18 / 17), "stack" = pages opened on top with a back arrow (17 / 16).
 */
export function mayaPageTitleFont(language: string, kind: "tab" | "stack" = "tab") {
  const bn = language === "bn";
  if (kind === "stack") {
    return bn
      ? { fontFamily: "HindSiliguri_700Bold", fontSize: 16 }
      : { fontFamily: MayaFontFamily.display, fontSize: 17, letterSpacing: 0.2 };
  }
  return bn
    ? { fontFamily: "HindSiliguri_700Bold", fontSize: 17, letterSpacing: 0.2 }
    : { fontFamily: MayaFontFamily.display, fontSize: 18, letterSpacing: 0.2 };
}

/** Plus Jakarta Sans (app default) -> DM Sans (Maya) for the same weight. */
export const MAYA_FONT_MAP: Record<string, string> = {
  PlusJakartaSans_400Regular: MayaFontFamily.regular,
  PlusJakartaSans_500Medium: MayaFontFamily.medium,
  PlusJakartaSans_600SemiBold: MayaFontFamily.semibold,
  PlusJakartaSans_700Bold: MayaFontFamily.bold,
  PlusJakartaSans_800ExtraBold: MayaFontFamily.extrabold,
};

/** Bangla fallbacks for the Maya faces (neither has Bengali glyphs). */
export const MayaBanglaFontFamily: Record<string, string> = {
  DMSans_400Regular: "HindSiliguri_400Regular",
  DMSans_500Medium: "HindSiliguri_500Medium",
  DMSans_600SemiBold: "HindSiliguri_600SemiBold",
  DMSans_700Bold: "HindSiliguri_700Bold",
  DMSans_800ExtraBold: "HindSiliguri_700Bold",
  Anton_400Regular: "HindSiliguri_700Bold",
};

/** Maya corners: 12px buttons and cards, 8px small buttons, pill chips. */
export const MayaRadius = { sm: 10, md: 14, lg: 16, xl: 20, pill: 999 };

/** Maya icon treatment: thin outline strokes. */
export const MAYA_ICON_STROKE = 1.5;

/**
 * Maya's strong hues (navy, violet, amber, red, slate) are made for white cards. Used as text or an
 * icon on a dark card they sink into it, so dark mode swaps each for a lighter tone of the same hue.
 * Unknown colours come back unchanged.
 */
const DARK_TONES: Record<string, string> = {
  "#171A2B": "#D6D9E8",
  "#4A5568": "#AAB3C7",
  "#5145CD": "#9C97FF",
  "#2D2A9E": "#9C97FF",
  "#B25E09": "#F5A524",
  "#9A6500": "#F5A524",
  "#E5485D": "#FF7185",
  "#1F86DB": "#9C97FF",
  "#4F46E5": "#A29EFF",
  "#12B886": "#22D193",
};
export function darkTone(color: string, isDark: boolean): string {
  if (!isDark || !color) return color;
  return DARK_TONES[color.toUpperCase()] ?? DARK_TONES[color] ?? color;
}

/**
 * The automatic version of darkTone, used by every ThemedText and Feather icon: in dark mode a text
 * or icon painted in Maya's deep red, violet, amber, slate or dark green (made for white cards) is
 * lifted to its light tone so it stays readable on the dark cards. Navy and blue are left alone,
 * because those sit on purpose on white buttons and chips.
 */
const AUTO_LIFT = new Set(["#E5485D", "#5145CD", "#B25E09", "#9A6500", "#4A5568", "#00875A"]);
const AUTO_LIFT_TO: Record<string, string> = { ...DARK_TONES, "#00875A": "#22D193" };
export function liftForDark(color: unknown, isDark: boolean): string | undefined {
  if (!isDark || typeof color !== "string") return undefined;
  const c = color.toUpperCase();
  return AUTO_LIFT.has(c) ? AUTO_LIFT_TO[c] : undefined;
}
