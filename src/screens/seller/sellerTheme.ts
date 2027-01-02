/**
 * Seller Hub look: clean business tool (slate + blue), separate from the main Farmers design.
 * It has a light and a dark set; SellerAppScreen calls setSellerDark() at the top of each render,
 * and S / STATUS_COLORS always read the current set, so every piece of the hub follows dark mode.
 */
const LIGHT = {
  bg: "#F5F7FA",
  surface: "#FFFFFF",
  sidebar: "#202936",
  sidebarText: "#CBD5E1",
  sidebarActive: "#202936",
  border: "#E2E8F0",
  text: "#202936",
  muted: "#545454",
  faint: "#545454",
  primary: "#009CFF",
  primarySoft: "#EFF6FF",
  success: "#00BB77",
  successSoft: "#DEF6ED",
  warning: "#B25E09",
  warningSoft: "#FFFBEB",
  danger: "#DA2F2F",
  dangerSoft: "#FEF2F2",
  dangerBorder: "#FECACA",
  thead: "#F8FAFC",
  radius: 10,
};
export type SellerPalette = typeof LIGHT;

// Same deep Maya navy as the main app's dark mode: darker page, slightly raised cards, soft white text.
const DARK: SellerPalette = {
  bg: "#0B1119",
  surface: "#141C27",
  sidebar: "#0F1620",
  sidebarText: "#A9B8CC",
  sidebarActive: "#1E2A3B",
  border: "#233146",
  text: "#E6EEF7",
  muted: "#A6B8CC",
  faint: "#8095AD",
  primary: "#2186DF",
  primarySoft: "#132A40",
  success: "#00BB77",
  successSoft: "#0E3026",
  warning: "#F29A2E",
  warningSoft: "#382810",
  danger: "#F26464",
  dangerSoft: "#3A1618",
  dangerBorder: "#5C2428",
  thead: "#101823",
  radius: 10,
};

const STATUS_LIGHT: Record<string, { fg: string; bg: string }> = {
  pending: { fg: "#B25E09", bg: "#FDF2E4" },
  confirmed: { fg: "#009CFF", bg: "#E3F4FF" },
  processing: { fg: "#009CFF", bg: "#E3F4FF" },
  shipped: { fg: "#009CFF", bg: "#CFFAFE" },
  delivered: { fg: "#00BB77", bg: "#DEF6ED" },
  cancelled: { fg: "#DA2F2F", bg: "#FAE4E4" },
};
const STATUS_DARK: Record<string, { fg: string; bg: string }> = {
  pending: { fg: "#F29A2E", bg: "#382810" },
  confirmed: { fg: "#37B1FF", bg: "#211F4A" },
  processing: { fg: "#37B1FF", bg: "#211F4A" },
  shipped: { fg: "#6CC6FF", bg: "#132A40" },
  delivered: { fg: "#00BB77", bg: "#0E3026" },
  cancelled: { fg: "#FF7B7B", bg: "#3A1618" },
};

let dark = false;
export function setSellerDark(d: boolean) {
  dark = !!d;
}
export function isSellerDark() {
  return dark;
}
export const SELLER_LIGHT = LIGHT;
export const SELLER_DARK = DARK;

export const S: SellerPalette = new Proxy({} as SellerPalette, {
  get: (_t, k: string) => (dark ? DARK : LIGHT)[k as keyof SellerPalette],
});

export const STATUS_COLORS: Record<string, { fg: string; bg: string }> = new Proxy({} as Record<string, { fg: string; bg: string }>, {
  get: (_t, k: string) => (dark ? STATUS_DARK : STATUS_LIGHT)[k],
  has: (_t, k: string) => k in STATUS_LIGHT,
  ownKeys: () => Reflect.ownKeys(STATUS_LIGHT),
  getOwnPropertyDescriptor: (_t, k: string) =>
    k in STATUS_LIGHT ? { enumerable: true, configurable: true, value: (dark ? STATUS_DARK : STATUS_LIGHT)[k] } : undefined,
});

export const NEXT_STATUS: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export const THEME_SWATCHES = ["#009CFF", "#009CFF", "#00BB77", "#009CFF", "#FF4BB7", "#B25E09", "#B25E09", "#202936"];
export const CATEGORIES = ["vegetables", "fruits", "grains", "fish", "livestock", "dairy", "seeds", "fertilizer", "equipment", "other"];
