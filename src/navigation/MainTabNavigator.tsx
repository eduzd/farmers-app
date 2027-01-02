import { auroraTitle } from "@/components/AuroraTitle";
import React from "react";
import { createBottomTabNavigator, BottomTabNavigationOptions } from "@react-navigation/bottom-tabs";
import { Feather } from "@/components/icons/Feather";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FontFamily } from "@/constants/theme";

import CommunityScreen from "@/screens/CommunityScreen";
import MarketScreenBase from "@/screens/MarketScreen";
import { withMayaScope } from "@/contexts/ThemeScope";
import { MayaColors, mayaPageTitleFont } from "@/constants/mayaTheme";

// The Market tab uses the Maya-style marketplace theme; the tab bar and other tabs do not.
const MarketScreen = withMayaScope(MarketScreenBase);
import ConnectScreen from "@/screens/ConnectScreen";
import ChatListScreen from "@/screens/ChatListScreen";
import ProfileScreen from "@/screens/ProfileScreen";
import { useTheme } from "@/hooks/useTheme";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useI18n } from "@/lib/i18n";
import { HomeIcon } from "@/components/icons/HomeIcon";
import { ProfileIcon } from "@/components/icons/ProfileIcon";
import { ChatIcon } from "@/components/icons/ChatIcon";
import { CountBadge } from "@/components/CountBadge";
import { useLiveStatus, useUnreadCounts } from "@/lib/liveStatus";

import { AppIcon } from "@/components/icons/AppIcon";
export type MainTabParamList = {
  Community: undefined;
  Connect: undefined;
  /** `category` comes from a carousel ad that opens one shop category. */
  Market: { category?: string; at?: number } | undefined;
  Chats: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

// Bottom bar sizes (a little bigger than before: icons 20 -> 23, labels 11 -> 12, bar 68 -> 74 on web).
const TAB_ICON_SIZE = 23;
const TAB_BAR_HEIGHT = Platform.OS === "web" ? 74 : 70; // plus the bottom safe area

export default function MainTabNavigator() {
  const { theme, isDark } = useTheme();
  const { t } = useI18n();
  const language = useI18n((st) => st.language);
  const insets = useSafeAreaInsets();
  // Keeps unread counts and online dots fresh while signed in.
  useLiveStatus();
  const unreadMessages = useUnreadCounts((s) => s.messages);

  const screenOptions: BottomTabNavigationOptions = {
    headerTitleAlign: "left",
    headerTitle: auroraTitle(undefined, "tab"),
    headerTransparent: false,
    headerShadowVisible: false,
    headerTintColor: theme.text,
    // Every tab title uses the Market title style (Anton / Hind Siliguri Bold).
    headerTitleStyle: { ...mayaPageTitleFont(language, "tab"), color: theme.text },
    headerStyle: {
      backgroundColor: theme.backgroundRoot,
    },
    tabBarActiveTintColor: theme.tabIconSelected,
    tabBarInactiveTintColor: theme.tabIconDefault,
    tabBarStyle: {
      position: "absolute",
      backgroundColor: Platform.select({
        ios: "transparent",
        android: theme.surfaceSecondary,
        web: theme.surfaceSecondary,
      }),
      // Sky & Ink bottom bar: surfaceContainerLow (#F9F9F9 / #121820), no top border.
      borderTopWidth: 0,
      elevation: 0,
      height: TAB_BAR_HEIGHT + insets.bottom,
      paddingTop: 7,
    },
    tabBarItemStyle: { paddingVertical: 2 },
    tabBarBackground: () =>
      Platform.OS === "ios" ? (
        <BlurView
          intensity={90}
          tint={isDark ? "dark" : "light"}
          style={StyleSheet.absoluteFill}
        />
      ) : null,
    tabBarLabelStyle: {
      fontFamily: FontFamily.medium,
      fontSize: 12,
      marginTop: 3,
    },
  };

  // Selected tab: primary at 14% behind the icon (the nav indicator pill).
  const navIndicator = isDark ? "rgba(55, 177, 255, 0.14)" : "rgba(0, 156, 255, 0.14)";

  const renderIcon =
    (name: keyof typeof Feather.glyphMap) =>
    ({ color, focused }: { color: string; focused: boolean }) => (
      <View style={[styles.iconPill, focused && { backgroundColor: navIndicator }]}>
        <AppIcon name={name} size={TAB_ICON_SIZE} color={color} />
      </View>
    );

  return (
    <Tab.Navigator
      initialRouteName="Community"
      screenOptions={screenOptions}
    >
      <Tab.Screen
        name="Community"
        component={CommunityScreen}
        options={{
          title: t("nav.home"),
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconPill, focused && { backgroundColor: navIndicator }]}>
              <HomeIcon size={TAB_ICON_SIZE} color={color} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Connect"
        component={ConnectScreen}
        options={{
          title: t("nav.connect"),
          headerTitle: auroraTitle(t("nav.connect"), "tab"),
          tabBarIcon: renderIcon("users"),
        }}
      />
      <Tab.Screen
        name="Market"
        component={MarketScreen}
        options={{
          title: t("nav.market"),
          headerTitle: auroraTitle(t("market.marketplace"), "tab"),
          headerStyle: { backgroundColor: MayaColors[isDark ? "dark" : "light"].backgroundRoot },
          headerTintColor: MayaColors[isDark ? "dark" : "light"].text,
          headerTitleStyle: {
            ...mayaPageTitleFont(language, "tab"),
            color: MayaColors[isDark ? "dark" : "light"].text,
          },
          tabBarIcon: renderIcon("shopping-bag"),
        }}
      />
      <Tab.Screen
        name="Chats"
        component={ChatListScreen}
        options={{
          title: t("nav.chats"),
          headerTitle: auroraTitle(t("chat.messages"), "tab"),
          tabBarButtonTestID: "tab-chats",
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconPill, focused && { backgroundColor: navIndicator }]}>
              <ChatIcon size={TAB_ICON_SIZE} color={color} />
              {/* Sits on the icon's top-right, inside the icon row, so it never touches the label. */}
              <CountBadge count={unreadMessages} style={styles.tabBadge} testID="tab-messages-badge" />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: t("nav.profile"),
          headerTitle: auroraTitle(t("nav.profile"), "tab"),
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconPill, focused && { backgroundColor: navIndicator }]}>
              <ProfileIcon size={TAB_ICON_SIZE} color={color} />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 54,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  tabBadge: {
    top: -4,
    left: 31,
  },
});
