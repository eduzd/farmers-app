/**
 * Sky & Ink page title: Anton 21 in capitals (English) followed by a 6dp gap and an 8dp circle
 * filled with the sky gradient (#37B1FF -> #009CFF), nudged 3dp down. Bangla keeps Hind Siliguri
 * Bold (Anton has no Bengali letters) with the same dot. Up to 2 lines, then an ellipsis.
 * Used as the header title of every navigator, so screens keep their own title text.
 * (The file name still says Aurora, the earlier look, so no screen had to change.)
 */
import React from "react";
import { Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useTheme";
import { useI18n } from "@/lib/i18n";
import { mayaPageTitleFont } from "@/constants/mayaTheme";

/** The 8dp sky-gradient dot that follows every page title. */
export function TitleDot({ style }: { style?: any }) {
  return (
    <LinearGradient
      colors={["#37B1FF", "#009CFF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[{ width: 8, height: 8, borderRadius: 4, marginLeft: 6 }, style]}
    />
  );
}

export function AuroraTitle({ children, kind = "stack" }: { children?: React.ReactNode; kind?: "tab" | "stack" }) {
  const { theme } = useTheme();
  const { language } = useI18n();
  const text = typeof children === "string" ? children : children == null ? "" : String(children);
  if (!text) return null;
  const bn = language === "bn" || /[\u0980-\u09FF]/.test(text);
  const font = mayaPageTitleFont(bn ? "bn" : "en", kind);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", flexShrink: 1 }} accessibilityRole="header">
      <Text numberOfLines={2} style={[font as any, { color: theme.text, textTransform: bn ? "none" : "uppercase", flexShrink: 1 }]}>
        {text}
      </Text>
      <TitleDot style={{ marginTop: 3 }} />
    </View>
  );
}

/** headerTitle option: auroraTitle("My Orders") for a fixed text, or auroraTitle() to show the screen's title. */
export function auroraTitle(text?: string, kind: "tab" | "stack" = "stack") {
  return ({ children }: { children?: string }) => <AuroraTitle kind={kind}>{text ?? children}</AuroraTitle>;
}
