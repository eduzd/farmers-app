/**
 * Aurora Midnight page title: Anton in capitals with a small violet dot after it (English);
 * Bangla keeps Hind Siliguri Bold (Anton has no Bengali letters) with the same dot.
 * Used as the header title of every navigator, so screens keep their own title text.
 */
import React from "react";
import { Text, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { useI18n } from "@/lib/i18n";
import { mayaPageTitleFont } from "@/constants/mayaTheme";

export function AuroraTitle({ children, kind = "stack" }: { children?: React.ReactNode; kind?: "tab" | "stack" }) {
  const { theme } = useTheme();
  const { language } = useI18n();
  const text = typeof children === "string" ? children : children == null ? "" : String(children);
  if (!text) return null;
  const bn = language === "bn" || /[\u0980-\u09FF]/.test(text);
  const font = mayaPageTitleFont(bn ? "bn" : "en", kind);
  const size = (font as any).fontSize || 17;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", flexShrink: 1 }} accessibilityRole="header">
      <Text numberOfLines={1} style={[font as any, { color: theme.text, textTransform: bn ? "none" : "uppercase", flexShrink: 1 }]}>
        {text}
      </Text>
      <View style={{ width: Math.round(size * 0.32), height: Math.round(size * 0.32), borderRadius: 99, backgroundColor: theme.primaryTint || theme.primary, marginLeft: 4, marginTop: bn ? 2 : Math.round(size * 0.35) }} />
    </View>
  );
}

/** headerTitle option: auroraTitle("My Orders") for a fixed text, or auroraTitle() to show the screen's title. */
export function auroraTitle(text?: string, kind: "tab" | "stack" = "stack") {
  return ({ children }: { children?: string }) => <AuroraTitle kind={kind}>{text ?? children}</AuroraTitle>;
}
