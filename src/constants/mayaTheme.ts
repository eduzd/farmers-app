/**
 * Sky & Ink theme for the whole app (main app and admin dashboard). The names still say
 * "Maya" (an earlier look) so no screen had to change; the values follow the Sky & Ink design
 * system (UI Design.md): sky blue #009CFF / #37B1FF as the one brand colour, Ink #202936 for
 * headings and the solid button in light theme, white / #0E131A pages, white / #18202B cards with
 * a 1px #E6E6E6 / #263040 border, DM Sans for text and Anton for page titles.
 *
 * Tints are only the tokens at a lower alpha. Many screens add their own alpha to a theme colour
 * (colour + "15"), so every colour here stays a plain 6-digit hex: the soft tints are the alpha
 * tint already laid over the page colour (for example Pink at 13% over white = #FFE8F6).
 *
 * Fonts: DM Sans and Anton are SIL Open Font License fonts (see assets/fonts/maya).
 * Neither has Bengali letters, so Bangla text renders with Hind Siliguri.
 */
import type { ThemeColors } from "@/constants/theme";

export const MayaPalette = {
  ink: "#202936", // Palette.Ink: headings on sky, primary button and selected chip (light)
  inkSoft: "#545454", // Palette.Text2: secondary text (light)
  sky: "#37B1FF", // Palette.Sky: brand blue, gradient start, primary in dark
  skyStrong: "#009CFF", // Palette.SkyMedium: primary in light, gradient end
  skySoft: "#E3F4FF", // Palette.SkyExtraLight: primaryContainer (light)
  skyMist: "#F9F9F9", // Palette.Bg2
  pink: "#FF4BB7", // Palette.Pink: secondary
  pinkSoft: "#FFE8F6", // Pink at 13% over white
  green: "#00BB77", // Palette.Success
  greenBright: "#00BB77",
  mint: "#DEF6ED", // Success at 13% over white
  mintStrong: "#DEF6ED",
  violet: "#009CFF", // no violet in Sky & Ink: primary
  lavender: "#E3F4FF",
  amber: "#B25E09", // Palette.Warning
  red: "#DA2F2F", // Palette.Error: live, stop, delete only
  line: "#E6E6E6", // Palette.Stroke: card borders, dividers
  surface: "#F9F9F9",
  surface2: "#E3F4FF",
  white: "#FFFFFF",
};

/** Sky & Ink colour roles (Material 3 roles from the design file, mapped onto the app's names). */
export const MayaColors: { light: ThemeColors; dark: ThemeColors } = {
  // Light theme (the default).
  light: {
    primary: "#009CFF",
    primaryTint: "#37B1FF",
    primaryDark: "#202936",
    primarySoft: "#E3F4FF",
    accent: "#FF4BB7",
    accentSoft: "#FFE8F6",
    text: "#000000",
    textSecondary: "#545454",
    textTertiary: "#545454",
    buttonText: "#FFFFFF",
    tabIconDefault: "#545454",
    tabIconSelected: "#009CFF",
    link: "#009CFF",
    backgroundRoot: "#FFFFFF",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#F5F5F5",
    backgroundTertiary: "#ECECEC",
    white: "#FFFFFF",
    overlay: "rgba(32, 41, 54, 0.45)",
    inputBorder: "#CFCFCF",
    inputBackground: "#FFFFFF",
    gradientStart: "#37B1FF",
    gradientEnd: "#009CFF",
    card: "#FFFFFF",
    cardBorder: "#E6E6E6",
    cardText: "#000000",
    surface: "#FFFFFF",
    surfaceSecondary: "#F9F9F9",
    divider: "#E6E6E6",
    border: "#E6E6E6",
    iconDefault: "#000000",
    iconSecondary: "#545454",
    success: "#00BB77",
    error: "#DA2F2F",
    warning: "#B25E09",
    info: "#009CFF",
    shadow: "rgba(32, 41, 54, 0.06)",
  },
  // Dark theme: #0E131A page, #18202B cards, sky primary with #00121F text on it.
  dark: {
    primary: "#37B1FF",
    primaryTint: "#37B1FF",
    primaryDark: "#009CFF",
    primarySoft: "#0B3550",
    accent: "#FF4BB7",
    accentSoft: "#2D1A2E",
    text: "#F4F6F9",
    textSecondary: "#A7B0BE",
    textTertiary: "#A7B0BE",
    buttonText: "#00121F",
    tabIconDefault: "#A7B0BE",
    tabIconSelected: "#37B1FF",
    link: "#37B1FF",
    backgroundRoot: "#0E131A",
    backgroundDefault: "#18202B",
    backgroundSecondary: "#202936",
    backgroundTertiary: "#2A3443",
    white: "#18202B",
    overlay: "rgba(10, 14, 19, 0.75)",
    inputBorder: "#3A4556",
    inputBackground: "#121820",
    gradientStart: "#37B1FF",
    gradientEnd: "#009CFF",
    card: "#18202B",
    cardBorder: "#263040",
    cardText: "#F4F6F9",
    surface: "#18202B",
    surfaceSecondary: "#121820",
    divider: "#263040",
    border: "#263040",
    iconDefault: "#F4F6F9",
    iconSecondary: "#A7B0BE",
    success: "#00BB77",
    error: "#FF6B6B",
    warning: "#F29A2E",
    info: "#37B1FF",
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
 * The one page-title style for the whole app (Sky & Ink headlineLarge): Anton 21 with 0.4 letter
 * spacing, always uppercase, in English. Anton has no Bengali glyphs, so Bangla uses Hind Siliguri
 * Bold one step smaller (Bangla letters are taller than Anton capitals at the same size).
 * Tab pages and pages opened on top use the same size, as the file says.
 */
export function mayaPageTitleFont(language: string, _kind: "tab" | "stack" = "tab") {
  const bn = language === "bn";
  return bn
    ? { fontFamily: "HindSiliguri_700Bold", fontSize: 19, lineHeight: 27 }
    : { fontFamily: MayaFontFamily.display, fontSize: 21, lineHeight: 27, letterSpacing: 0.4 };
}

/** Plus Jakarta Sans (app default) -> DM Sans for the same weight. */
export const MAYA_FONT_MAP: Record<string, string> = {
  PlusJakartaSans_400Regular: MayaFontFamily.regular,
  PlusJakartaSans_500Medium: MayaFontFamily.medium,
  PlusJakartaSans_600SemiBold: MayaFontFamily.semibold,
  PlusJakartaSans_700Bold: MayaFontFamily.bold,
  PlusJakartaSans_800ExtraBold: MayaFontFamily.extrabold,
};

/** Bangla fallbacks for DM Sans and Anton (neither has Bengali glyphs). */
export const MayaBanglaFontFamily: Record<string, string> = {
  DMSans_400Regular: "HindSiliguri_400Regular",
  DMSans_500Medium: "HindSiliguri_500Medium",
  DMSans_600SemiBold: "HindSiliguri_600SemiBold",
  DMSans_700Bold: "HindSiliguri_700Bold",
  DMSans_800ExtraBold: "HindSiliguri_700Bold",
  Anton_400Regular: "HindSiliguri_700Bold",
};

/** Sky & Ink corners: sm 10 (thumbnails), md 12 (buttons, icon badges), lg 20 (cards), xl 24 (hero cards), pill. */
export const MayaRadius = { sm: 10, md: 12, lg: 20, xl: 24, pill: 999 };

/** Heroicons v2 outline: 1.5 stroke. */
export const MAYA_ICON_STROKE = 1.5;

/**
 * Strong light-theme hues (ink, secondary grey, sky medium, warning, error) are made for white
 * cards. Used as text or an icon on a dark card they sink into it, so dark mode swaps each for the
 * dark-theme role of the same hue. Unknown colours come back unchanged.
 */
const DARK_TONES: Record<string, string> = {
  "#202936": "#F4F6F9",
  "#000000": "#F4F6F9",
  "#545454": "#A7B0BE",
  "#009CFF": "#37B1FF",
  "#B25E09": "#F29A2E",
  "#DA2F2F": "#FF6B6B",
};
export function darkTone(color: string, isDark: boolean): string {
  if (!isDark || !color) return color;
  return DARK_TONES[color.toUpperCase()] ?? DARK_TONES[color] ?? color;
}

/**
 * The automatic version of darkTone, used by every ThemedText and icon: in dark mode a text or icon
 * painted in the light-theme error red, sky medium, warning amber, grey or dark green is lifted to
 * its dark-theme tone so it stays readable on the dark cards. Ink is left alone, because it sits on
 * purpose on sky fills (the hero card).
 */
const AUTO_LIFT = new Set(["#DA2F2F", "#009CFF", "#B25E09", "#545454", "#00875A"]);
const AUTO_LIFT_TO: Record<string, string> = { ...DARK_TONES, "#00875A": "#00BB77" };
export function liftForDark(color: unknown, isDark: boolean): string | undefined {
  if (!isDark || typeof color !== "string") return undefined;
  const c = color.toUpperCase();
  return AUTO_LIFT.has(c) ? AUTO_LIFT_TO[c] : undefined;
}
