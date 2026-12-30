import React, { useState } from "react";
import { View, StyleSheet, Pressable, Modal, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@/components/icons/Feather";
import { ThemedText } from "@/components/ThemedText";
import { TextInput } from "@/components/MayaText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, FontFamily } from "@/constants/theme";

export const MAX_POST_TAGS = 3;

/** Suggested tags: [Bangla, English]. The picked tag is saved in the language it was picked in. */
export const SUGGESTED_TAGS: [string, string][] = [
  ["মাছ চাষ", "Fish farming"], ["ধান", "Rice"], ["পুকুর", "Pond"], ["খাবার", "Feed"],
  ["রোগ", "Disease"], ["সার", "Fertilizer"], ["বীজ", "Seeds"], ["সেচ", "Irrigation"],
  ["গরু", "Cattle"], ["মুরগি", "Poultry"], ["সবজি", "Vegetables"], ["বাজার দর", "Market price"],
  ["আবহাওয়া", "Weather"], ["প্রশ্ন", "Question"], ["সফলতা", "Success story"], ["সতর্কতা", "Warning"],
];

/** The tags on a post, shown in the feed and on the post page. */
export function PostTagChips({ tags, onPressTag }: { tags?: string[] | null; onPressTag?: (tag: string) => void }) {
  const { theme } = useTheme();
  if (!tags?.length) return null;
  return (
    <View style={styles.chipRow} testID="post-tags">
      {tags.slice(0, MAX_POST_TAGS).map((tag) => (
        <Pressable
          key={tag}
          disabled={!onPressTag}
          onPress={() => onPressTag?.(tag)}
          accessibilityRole={onPressTag ? "button" : undefined}
          style={[styles.chip, { backgroundColor: theme.primary + "16" }]}
        >
          <ThemedText style={[styles.chipText, { color: theme.primary }]}>#{tag}</ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

/** Dedicated tag page: pick up to three tags, or type your own. */
export function TagPickerPage({
  visible, bn, value, onChange, onClose,
}: {
  visible: boolean;
  bn: boolean;
  value: string[];
  onChange: (tags: string[]) => void;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [custom, setCustom] = useState("");
  const toggle = (tag: string) => {
    if (value.some((t) => t.toLowerCase() === tag.toLowerCase())) {
      onChange(value.filter((t) => t.toLowerCase() !== tag.toLowerCase()));
    } else if (value.length < MAX_POST_TAGS) {
      onChange([...value, tag]);
    }
  };
  const addCustom = () => {
    const tag = custom.replace(/^#+/, "").replace(/\s+/g, " ").trim().slice(0, 30);
    if (tag) toggle(tag);
    setCustom("");
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} testID="tag-picker">
      <View style={{ flex: 1, backgroundColor: theme.backgroundRoot, paddingTop: insets.top + 8 }}>
        <View style={styles.head}>
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={bn ? "পিছনে" : "Back"} testID="tag-picker-back">
            <Feather name="arrow-left" size={22} color={theme.text} />
          </Pressable>
          <ThemedText type="h4" style={{ flex: 1, color: theme.text }}>{bn ? "ট্যাগ বাছুন" : "Choose tags"}</ThemedText>
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" testID="tag-picker-done">
            <ThemedText style={{ color: theme.primary, fontFamily: FontFamily.semibold }}>{bn ? "হয়ে গেছে" : "Done"}</ThemedText>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
          <ThemedText type="caption" muted style={{ marginBottom: Spacing.md }}>
            {bn
              ? `সর্বোচ্চ ${MAX_POST_TAGS}টি ট্যাগ। বাছাই করা: ${value.length}টি`
              : `Up to ${MAX_POST_TAGS} tags. Selected: ${value.length}`}
          </ThemedText>
          {value.length ? (
            <View style={[styles.chipRow, { marginBottom: Spacing.lg }]}>
              {value.map((tag) => (
                <Pressable key={tag} onPress={() => toggle(tag)} style={[styles.chip, styles.chipBig, { backgroundColor: theme.primary }]}>
                  <ThemedText style={[styles.chipText, { color: "#FFFFFF" }]}>#{tag}</ThemedText>
                  <Feather name="x" size={13} color="#FFFFFF" />
                </Pressable>
              ))}
            </View>
          ) : null}
          <View style={styles.chipRow}>
            {SUGGESTED_TAGS.map(([bnTag, enTag]) => {
              const tag = bn ? bnTag : enTag;
              const on = value.some((t) => t.toLowerCase() === tag.toLowerCase());
              const full = !on && value.length >= MAX_POST_TAGS;
              return (
                <Pressable
                  key={enTag}
                  onPress={() => toggle(tag)}
                  disabled={full}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on, disabled: full }}
                  testID={`tag-option-${enTag}`}
                  style={[styles.chip, styles.chipBig, {
                    backgroundColor: on ? theme.primary : theme.backgroundSecondary,
                    opacity: full ? 0.4 : 1,
                  }]}
                >
                  <ThemedText style={[styles.chipText, { color: on ? "#FFFFFF" : theme.text }]}>#{tag}</ThemedText>
                  {on ? <Feather name="check" size={13} color="#FFFFFF" /> : null}
                </Pressable>
              );
            })}
          </View>
          <ThemedText type="caption" muted style={{ marginTop: Spacing.xl, marginBottom: Spacing.sm }}>
            {bn ? "নিজের ট্যাগ লিখুন" : "Type your own tag"}
          </ThemedText>
          <View style={styles.customRow}>
            <TextInput
              testID="tag-custom-input"
              value={custom}
              onChangeText={setCustom}
              placeholder={bn ? "যেমন: রুই মাছ" : "e.g. Rui fish"}
              placeholderTextColor={theme.textTertiary}
              maxLength={30}
              returnKeyType="done"
              onSubmitEditing={addCustom}
              style={[styles.customInput, { color: theme.text, borderColor: theme.inputBorder, backgroundColor: theme.backgroundDefault }]}
            />
            <Pressable
              onPress={addCustom}
              disabled={!custom.trim() || value.length >= MAX_POST_TAGS}
              accessibilityRole="button"
              testID="tag-custom-add"
              style={[styles.addBtn, { backgroundColor: theme.primary, opacity: !custom.trim() || value.length >= MAX_POST_TAGS ? 0.45 : 1 }]}
            >
              <Feather name="plus" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingBottom: 10 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  chipBig: { paddingHorizontal: 14, paddingVertical: 9 },
  chipText: { fontSize: 13, fontFamily: FontFamily.semibold },
  customRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  customInput: { flex: 1, height: 46, borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: 14, fontSize: 15 },
  addBtn: { width: 46, height: 46, borderRadius: BorderRadius.md, alignItems: "center", justifyContent: "center" },
});
