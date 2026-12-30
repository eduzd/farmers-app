import React, { useRef, useState } from 'react';
import { View, StyleSheet, Pressable, Modal, ScrollView, Platform, useWindowDimensions } from 'react-native';
import { Text, TextInput } from '@/components/MayaText';
import { Feather } from '@/components/icons/Feather';
import { Spacing, Typography, BorderRadius } from '@/constants/theme';
import { tr } from '@/lib/tr';

/**
 * The calculators' name dropdown (first used for the fish name in the Arat calculator, now shared
 * with the Feed Making Calculator). The list opens from the left, right under the field that was
 * tapped (above it when the field is near the bottom of the screen), not in the middle of the screen.
 * Long lists scroll inside the menu. With `customPlaceholder`, the menu ends with a small box where
 * the user types a name that is not in the list.
 */
export interface CalcDropdownOption {
  /** What is saved in the row when this option is picked. */
  value: string;
  /** Shown in the list; defaults to value. */
  label?: string;
  /** A small second line on the right (for example "~15%"). */
  hint?: string;
}

export interface CalcDropdownColors {
  text: string;
  textSecondary: string;
  textTertiary: string;
  card: string;
  border: string;
  primary: string;
}

export const CALC_MENU_W = 180;
export const CALC_ITEM_H = 46;
const CUSTOM_H = 56;

export function CalcDropdown({
  value, options, onSelect, colors, placeholder, testID = 'arat-fish-trigger', menuTestID = 'arat-fish-menu',
  optionTestID, menuWidth = CALC_MENU_W, textLines = 1, customPlaceholder, customAddLabel, customTestID, accessibilityLabel, containerStyle,
  searchable = false, searchPlaceholder,
}: {
  value: string;
  options: CalcDropdownOption[];
  /** custom is true when the name was typed in the custom box. */
  onSelect: (value: string, custom: boolean) => void;
  colors: CalcDropdownColors;
  placeholder: string;
  testID?: string;
  menuTestID?: string;
  optionTestID?: string;
  menuWidth?: number;
  /** Lines the chosen name may use in the field (long names wrap instead of being cut). */
  textLines?: number;
  /** Turns on the "type your own" box at the end of the list. */
  customPlaceholder?: string;
  customAddLabel?: string;
  customTestID?: string;
  accessibilityLabel?: string;
  /** Width share in the row (Arat uses flex 1). */
  containerStyle?: any;
  /** Search box at the top of the menu; typing filters the list (Feed Making Calculator). */
  searchable?: boolean;
  searchPlaceholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  const [typed, setTyped] = useState('');
  const [anchor, setAnchor] = useState<{ x: number; y: number; h: number } | null>(null);
  const triggerRef = useRef<View>(null);
  const { width: winW, height: winH } = useWindowDimensions();

  const open = () => {
    const node: any = triggerRef.current;
    if (node && typeof node.measureInWindow === 'function') {
      node.measureInWindow((x: number, y: number, _w: number, h: number) => {
        setAnchor(Number.isFinite(x) && Number.isFinite(y) ? { x, y, h } : null);
        setVisible(true);
      });
    } else {
      setAnchor(null);
      setVisible(true);
    }
  };
  const close = () => { setVisible(false); setTyped(''); };

  const useCustom = () => {
    const name = typed.trim().slice(0, 60);
    if (!name) return;
    const hit = options.find((o) => o.value.toLowerCase() === name.toLowerCase() || (o.label || '').toLowerCase() === name.toLowerCase());
    onSelect(hit ? hit.value : name, !hit);
    close();
  };

  // Where the modal's own box sits in the window (on a wide web screen the app is a centred column,
  // so the modal is not at 0,0); positions below are in the modal's box.
  const [frame, setFrame] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const fillRef = useRef<View>(null);
  const measureFrame = () => {
    const node: any = fillRef.current;
    if (node && typeof node.measureInWindow === 'function') {
      node.measureInWindow((x: number, y: number, w: number, h: number) => {
        if ([x, y, w, h].every(Number.isFinite) && w > 0 && h > 0) setFrame({ x, y, w, h });
      });
    }
  };
  const boxW = frame?.w ?? winW;
  const boxH = frame?.h ?? winH;
  const width = Math.min(menuWidth, boxW - Spacing.sm * 2);
  const query = searchable ? typed.trim().toLowerCase() : '';
  const visibleOptions = query
    ? options.filter((o) => o.value.toLowerCase().includes(query) || (o.label || '').toLowerCase().includes(query))
    : options;
  const fullH = visibleOptions.length * CALC_ITEM_H + (customPlaceholder ? CUSTOM_H : 0) + (searchable ? CUSTOM_H : 0) + 2;
  // Short lists show whole (as in Arat); long ones scroll inside the menu.
  let menuH = Math.min(fullH, Math.max(CALC_ITEM_H * 3, Math.round(boxH * 0.55)));
  let menuPos: { left: number; top: number } = { left: Spacing.md, top: Math.max(Spacing.md, (boxH - menuH) / 2) };
  if (anchor) {
    const ax = anchor.x - (frame?.x ?? 0);
    const ay = anchor.y - (frame?.y ?? 0);
    const left = Math.max(Spacing.sm, Math.min(ax, boxW - width - Spacing.sm));
    const below = boxH - Spacing.md - (ay + anchor.h + 4);
    const above = ay - 4 - Spacing.md;
    let top: number;
    if (menuH <= below) top = ay + anchor.h + 4;
    else if (menuH <= above) top = ay - menuH - 4;
    else if (below >= above) { menuH = Math.max(CALC_ITEM_H * 2, below); top = ay + anchor.h + 4; }
    else { menuH = Math.max(CALC_ITEM_H * 2, above); top = ay - menuH - 4; }
    menuPos = { left, top };
  }
  const shown = options.find((o) => o.value === value);

  return (
    <View style={[styles.dropdownContainer, containerStyle]}>
      <Pressable
        ref={triggerRef}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={[styles.dropdownTrigger, { borderColor: colors.border, backgroundColor: colors.card }]}
        onPress={open}
      >
        <Text style={[styles.dropdownText, { color: value ? colors.text : colors.textTertiary }]} numberOfLines={textLines}>
          {value ? (shown?.label || value) : placeholder}
        </Text>
        <Feather name="chevron-down" size={16} color={colors.textSecondary} />
      </Pressable>

      <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
        <View ref={fillRef} onLayout={measureFrame} pointerEvents="none" style={StyleSheet.absoluteFill} />
        <Pressable style={styles.dropdownOverlay} onPress={close} accessibilityLabel={tr('বন্ধ')} />
        <View testID={menuTestID} style={[styles.dropdownMenu, { width, maxHeight: menuH, backgroundColor: colors.card, borderColor: colors.border, left: menuPos.left, top: menuPos.top }]}>
          {searchable ? (
            <View style={[styles.customRow, { borderTopWidth: 0, borderBottomWidth: 1, borderBottomColor: colors.border }]}>
              <Feather name="search" size={16} color={colors.textSecondary} />
              <TextInput
                testID={customTestID ? `${customTestID}-search` : undefined}
                style={[styles.customInput, { color: colors.text, borderColor: colors.border }]}
                value={typed}
                onChangeText={setTyped}
                placeholder={searchPlaceholder || customPlaceholder}
                placeholderTextColor={colors.textTertiary}
                returnKeyType="done"
                onSubmitEditing={useCustom}
                maxLength={60}
                autoFocus
              />
              {typed.trim() ? (
                <Pressable
                  testID={customTestID}
                  accessibilityRole="button"
                  accessibilityLabel={customAddLabel}
                  onPress={useCustom}
                  style={[styles.customAdd, { backgroundColor: colors.primary }]}
                >
                  <Feather name="check" size={18} color="#FFFFFF" />
                </Pressable>
              ) : null}
            </View>
          ) : null}
          <ScrollView bounces={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={fullH > menuH}>
            {visibleOptions.map((o) => (
              <Pressable
                key={o.value}
                testID={optionTestID}
                style={[styles.dropdownItem, value === o.value && { backgroundColor: colors.primary + '20' }]}
                onPress={() => {
                  onSelect(o.value, false);
                  close();
                }}
              >
                <Text style={[styles.dropdownItemText, { color: colors.text }]} numberOfLines={1}>{o.label || o.value}</Text>
                {o.hint ? <Text style={[styles.dropdownHint, { color: colors.textSecondary }]}>{o.hint}</Text> : null}
                {value === o.value ? <Feather name="check" size={16} color={colors.primary} /> : null}
              </Pressable>
            ))}
            {searchable && query && visibleOptions.length === 0 ? (
              <View style={styles.dropdownItem}>
                <Text style={[styles.dropdownItemText, { color: colors.textSecondary }]} numberOfLines={2}>
                  {tr('Not in the list — tap ✓ to add it with this name')}
                </Text>
              </View>
            ) : null}
            {customPlaceholder && !searchable ? (
              <View style={[styles.customRow, { borderTopColor: colors.border }]}>
                <TextInput
                  testID={customTestID ? `${customTestID}-input` : undefined}
                  style={[styles.customInput, { color: colors.text, borderColor: colors.border }]}
                  value={typed}
                  onChangeText={setTyped}
                  placeholder={customPlaceholder}
                  placeholderTextColor={colors.textTertiary}
                  returnKeyType="done"
                  onSubmitEditing={useCustom}
                  maxLength={60}
                />
                <Pressable
                  testID={customTestID}
                  accessibilityRole="button"
                  accessibilityLabel={customAddLabel}
                  onPress={useCustom}
                  disabled={!typed.trim()}
                  style={[styles.customAdd, { backgroundColor: colors.primary, opacity: typed.trim() ? 1 : 0.45 }]}
                >
                  <Feather name="check" size={18} color="#FFFFFF" />
                </Pressable>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  dropdownContainer: { flex: 1 },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xs,
    paddingVertical: Platform.OS === 'ios' ? Spacing.sm : Spacing.xs,
  },
  dropdownText: { fontSize: Typography.sizes.xs, flexShrink: 1 },
  dropdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  dropdownMenu: {
    position: 'absolute',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: CALC_ITEM_H,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xs,
  },
  dropdownItemText: { fontSize: Typography.sizes.md, flex: 1 },
  dropdownHint: { fontSize: 12 },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    height: CUSTOM_H,
    paddingHorizontal: Spacing.sm,
    borderTopWidth: 1,
  },
  customInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    fontSize: Typography.sizes.sm,
  },
  customAdd: { width: 40, height: 40, borderRadius: BorderRadius.sm, alignItems: 'center', justifyContent: 'center' },
});
