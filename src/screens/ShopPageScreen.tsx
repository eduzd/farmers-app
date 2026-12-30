import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AppIcon } from "@/components/icons/AppIcon";
import { View, StyleSheet, Pressable, FlatList, ActivityIndicator, RefreshControl, Share, Platform, Alert } from "react-native";
import { TextInput } from "@/components/MayaText";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@/components/icons/Feather";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useI18n } from "@/lib/i18n";
import { mayaPageTitleFont } from "@/constants/mayaTheme";
import { apiGet, apiPost, isLoggedIn, currentUserId } from "@/lib/api";
import { sellRule, perUnitText } from "@shared/selling";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { BuyerPreviewBar, readPreview, BuyerPreviewInfo } from "@/components/BuyerPreview";
import { useCartStore } from "@/lib/cartStore";
import { publicLink } from "@/lib/guestOrders";

/**
 * Shops in the main app. With a slug: one shop (a company or a seller) and all its products.
 * Without one: every open shop, so buyers can see which company a product comes from.
 */
export type ShopSummary = {
  id: string; name: string; slug: string; tagline?: string; description?: string; logo?: string; banner?: string;
  themeColor?: string; location?: string; phone?: string; category?: string; verified?: boolean; companyShop?: boolean; products?: number;
};

export function ShopLogo({ shop, size = 52 }: { shop: Pick<ShopSummary, "name" | "logo" | "themeColor">; size?: number }) {
  const color = shop.themeColor || "#12B886";
  const initials = (shop.name || "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  if (shop.logo) return <Image source={{ uri: shop.logo }} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" />;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: "center", justifyContent: "center" }}>
      <ThemedText style={{ color: "#fff", fontWeight: "800", fontSize: size * 0.36 }}>{initials}</ThemedText>
    </View>
  );
}

export default function ShopPageScreen() {
  const { theme } = useTheme();
  const realInsets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "ShopPage">>();
  const slug = route.params?.slug;
  // Opened from the admin app's "View as buyer": the same page, loaded through the admin preview route so a
  // suspended shop still opens; it shows only what buyers would see.
  const preview = readPreview(route.params);
  const [previewInfo, setPreviewInfo] = useState<BuyerPreviewInfo | null>(preview);
  const insets = preview ? { ...realInsets, top: 0 } : realInsets;
  const bn = useI18n().language === "bn";
  const [shop, setShop] = useState<any>(null);
  const [shops, setShops] = useState<ShopSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [followBusy, setFollowBusy] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      if (slug && preview) {
        const r: any = await apiGet(`/api/admin/manage/preview/stores/${encodeURIComponent(slug)}`);
        setShop({ store: r.store, products: r.products });
        setPreviewInfo({ kind: "shop", reasons: r.reasons || [], leftOut: Number(r.leftOut) || 0 });
      } else if (slug) setShop(await apiGet(`/api/stores/${encodeURIComponent(slug)}`));
      else setShops(await apiGet<ShopSummary[]>("/api/stores"));
    } catch (e: any) {
      setError(e?.message || (bn ? "লোড করা যায়নি" : "Couldn't load"));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [slug, bn, !!preview]);
  useEffect(() => { load(); }, [load]);

  const products = useMemo(() => {
    const list: any[] = (shop?.products || []).map((p: any) => ({
      ...p, price: Number(p.price) || 0, currency: p.currency || "৳", rating: Number(p.rating) || 0,
      seller: p.seller || shop?.store?.name || "", location: p.location || shop?.store?.location || "",
      image: p.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400",
    }));
    const s = q.trim().toLowerCase();
    return s ? list.filter((p) => `${p.name} ${p.category || ""}`.toLowerCase().includes(s)) : list;
  }, [shop, q]);
  const shopList = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? shops.filter((x) => `${x.name} ${x.tagline || ""} ${x.location || ""} ${x.category || ""}`.toLowerCase().includes(s)) : shops;
  }, [shops, q]);

  const cartCount = useCartStore((c) => c.items.length);
  const shareShop = async () => {
    if (!slug) return;
    const url = publicLink(`/shop/${encodeURIComponent(slug)}`);
    const name = shop?.store?.name || "";
    const message = bn ? `${name} — Farmers-এ দোকান দেখুন, অ্যাকাউন্ট ছাড়াই কিনুন: ${url}` : `${name} on Farmers — shop here, no account needed: ${url}`;
    try {
      if (Platform.OS === "web" && typeof navigator !== "undefined" && (navigator as any).share) await (navigator as any).share({ title: name, text: message, url });
      else if (Platform.OS === "web" && typeof navigator !== "undefined" && navigator.clipboard) { await navigator.clipboard.writeText(url); }
      else await Share.share({ message, url });
    } catch {}
  };
  const askLogin = (whatBn: string, whatEn: string) => {
    Alert.alert(
      bn ? `${whatBn} লগ ইন করুন` : `Log in to ${whatEn}`,
      bn ? "অ্যাকাউন্ট ছাড়াই কেনা যায়। এর জন্য লগ ইন করুন।" : "You can buy without an account. For this, please log in.",
      [
        { text: bn ? "বাতিল" : "Cancel", style: "cancel" },
        { text: bn ? "লগ ইন" : "Log in", onPress: () => navigation.navigate("Login" as any) },
      ],
    );
  };
  const toggleFollow = async () => {
    if (!slug || followBusy) return;
    if (!isLoggedIn()) return askLogin("দোকান ফলো করতে", "follow this shop");
    setFollowBusy(true);
    try {
      const r: any = await apiPost(`/api/stores/${encodeURIComponent(slug)}/follow`, {});
      setShop((prev: any) => (prev ? { ...prev, store: { ...prev.store, isFollowing: !!r.following, followerCount: Number(r.followerCount) || 0 } } : prev));
    } catch (e: any) {
      Alert.alert(bn ? "হয়নি" : "Couldn't do that", e?.message || (bn ? "আবার চেষ্টা করুন" : "Please try again"));
    } finally {
      setFollowBusy(false);
    }
  };
  const messageShop = () => {
    const st = shop?.store || {};
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (st.companyShop) {
      navigation.navigate("Support" as any);
      return;
    }
    if (!isLoggedIn()) return askLogin("দোকানে মেসেজ পাঠাতে", "message this shop");
    navigation.navigate("Chat", {
      conversationId: st.ownerId,
      userName: st.name || "",
      userInitials: (st.name || "?").substring(0, 2).toUpperCase(),
    });
  };
  const header = (title: string) => (
    <>
    {previewInfo ? <BuyerPreviewBar info={previewInfo} topInset={realInsets.top} onClose={() => navigation.goBack()} /> : null}
    <View style={[styles.topBar, { paddingTop: insets.top + 8, backgroundColor: theme.backgroundRoot }]}>
      <Pressable testID="shop-back" hitSlop={10} onPress={() => (navigation.canGoBack() ? navigation.goBack() : null)} style={styles.backBtn}>
        <AppIcon name="arrow-left" size={22} color={theme.text} />
      </Pressable>
      <ThemedText type="h4" style={{ ...mayaPageTitleFont(bn ? "bn" : "en", "stack"), lineHeight: 24, fontWeight: "400", color: theme.text, flex: 1 }} numberOfLines={1}>{title}</ThemedText>
      {!preview && slug && shop ? (
        <Pressable testID="shop-share" hitSlop={10} onPress={shareShop} style={styles.backBtn} accessibilityLabel={bn ? "দোকানের লিংক শেয়ার করুন" : "Share shop link"}>
          <AppIcon name="share-2" size={20} color={theme.text} />
        </Pressable>
      ) : null}
      {!preview ? (
        <Pressable testID="shop-cart" hitSlop={10} onPress={() => navigation.navigate("Cart")} style={styles.backBtn} accessibilityLabel={bn ? "কার্ট" : "Cart"}>
          <AppIcon name="shopping-cart" size={21} color={theme.text} />
          {cartCount > 0 ? (
            <View style={[styles.cartBadge, { backgroundColor: theme.primary }]}>
              <ThemedText style={styles.cartBadgeText}>{cartCount > 9 ? "9+" : cartCount}</ThemedText>
            </View>
          ) : null}
        </Pressable>
      ) : null}
    </View>
    </>
  );
  const search = (
    <View style={[styles.search, { backgroundColor: theme.backgroundSecondary }]}>
      <AppIcon name="search" size={16} color={theme.textSecondary} />
      <TextInput
        testID="shop-search"
        value={q}
        onChangeText={setQ}
        placeholder={slug ? (bn ? "এই দোকানে খুঁজুন" : "Search this shop") : bn ? "দোকান খুঁজুন" : "Search shops"}
        placeholderTextColor={theme.textSecondary}
        style={[styles.searchInput, { color: theme.text }]}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.flex, { backgroundColor: theme.backgroundRoot }]}>
        {header(slug ? "" : bn ? "দোকান সমূহ" : "Shops")}
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />
      </View>
    );
  }
  if (error) {
    return (
      <View style={[styles.flex, { backgroundColor: theme.backgroundRoot }]}>
        {header(bn ? "দোকান" : "Shop")}
        <View style={styles.empty}>
          <AppIcon name="alert-circle" size={40} color={theme.textSecondary} />
          <ThemedText style={{ color: theme.textSecondary, marginTop: 8 }}>{error}</ThemedText>
          <Pressable onPress={() => { setLoading(true); load(); }} style={[styles.retry, { borderColor: theme.primary }]}>
            <ThemedText style={{ color: theme.primary, fontWeight: "700" }}>{bn ? "আবার চেষ্টা" : "Try again"}</ThemedText>
          </Pressable>
        </View>
      </View>
    );
  }

  if (!slug) {
    return (
      <View testID="shops-list" style={[styles.flex, { backgroundColor: theme.backgroundRoot }]}>
        {header(bn ? "দোকান সমূহ" : "Shops")}
        <FlatList
          data={shopList}
          keyExtractor={(s) => s.id}
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24, gap: 10 }}
          ListHeaderComponent={search}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[theme.primary]} tintColor={theme.primary} />}
          ListEmptyComponent={<ThemedText style={{ color: theme.textSecondary, textAlign: "center", marginTop: 30 }}>{bn ? "কোনো দোকান নেই" : "No shops yet"}</ThemedText>}
          renderItem={({ item }) => (
            <Pressable
              testID={`shop-row-${item.slug}`}
              onPress={() => { Haptics.selectionAsync(); navigation.push("ShopPage", { slug: item.slug }); }}
              style={({ pressed }) => [styles.shopRow, { backgroundColor: theme.card, borderColor: theme.cardBorder, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
            >
              <ShopLogo shop={item} size={48} />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <ThemedText style={{ color: theme.text, fontWeight: "700", fontSize: 15, flexShrink: 1 }} numberOfLines={1}>{item.name}</ThemedText>
                  {item.verified ? <AppIcon name="check-circle" size={14} color={theme.primary} /> : null}
                </View>
                <ThemedText style={{ color: theme.textSecondary, fontSize: 12.5 }} numberOfLines={1}>
                  {[item.tagline || item.category, item.location].filter(Boolean).join(" · ") || (bn ? "দোকান" : "Shop")}
                </ThemedText>
              </View>
              <ThemedText style={{ color: theme.primary, fontWeight: "700", fontSize: 12.5 }}>
                {bn ? `${item.products || 0}টি পণ্য` : `${item.products || 0} product${item.products === 1 ? "" : "s"}`}
              </ThemedText>
            </Pressable>
          )}
        />
      </View>
    );
  }

  const st = shop?.store || {};
  const color = st.themeColor || theme.primary;
  return (
    <View testID={preview ? "shop-preview" : "shop-page"} style={[styles.flex, { backgroundColor: theme.backgroundRoot }]}>
      {header(st.name || "")}
      <FlatList
        data={products}
        keyExtractor={(p) => p.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, gap: 12 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[theme.primary]} tintColor={theme.primary} />}
        ListHeaderComponent={
          <View>
            <View style={[styles.banner, { backgroundColor: color + "18" }]}>
              {st.banner ? <Image source={{ uri: st.banner }} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
            </View>
            <View style={styles.shopHead}>
              <View style={[styles.logoRing, { borderColor: theme.backgroundRoot }]}><ShopLogo shop={st} size={72} /></View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 }}>
                <ThemedText testID="shop-name" type="h3" style={{ color: theme.text }}>{st.name}</ThemedText>
                {st.verified ? <AppIcon name="check-circle" size={18} color={theme.primary} /> : null}
              </View>
              {st.tagline ? <ThemedText style={{ color: theme.textSecondary, marginTop: 2, textAlign: "center" }}>{st.tagline}</ThemedText> : null}
              <View style={styles.metaRow}>
                {st.location ? <Meta icon="map-pin" text={st.location} /> : null}
                {st.phone ? <Meta icon="phone" text={st.phone} /> : null}
                <Meta icon="package" text={bn ? `${shop?.products?.length || 0}টি পণ্য` : `${shop?.products?.length || 0} products`} />
              </View>
              {st.description ? <ThemedText style={{ color: theme.text, marginTop: 10, lineHeight: 20 }}>{st.description}</ThemedText> : null}
              {!preview && st.ownerId !== currentUserId() ? (
                <View style={styles.shopActions}>
                  <Pressable
                    testID="shop-follow"
                    accessibilityRole="button"
                    disabled={followBusy}
                    onPress={toggleFollow}
                    style={[styles.shopActionBtn, st.isFollowing
                      ? { backgroundColor: theme.backgroundSecondary, borderWidth: 1, borderColor: theme.cardBorder }
                      : { backgroundColor: theme.primary }]}
                  >
                    <AppIcon name={st.isFollowing ? "user-check" : "user-plus"} size={16} color={st.isFollowing ? theme.text : "#fff"} />
                    <ThemedText style={{ color: st.isFollowing ? theme.text : "#fff", fontWeight: "700", fontSize: 13.5 }}>
                      {st.isFollowing ? (bn ? "ফলোয়িং" : "Following") : (bn ? "ফলো করুন" : "Follow")}
                      {Number(st.followerCount) > 0 ? ` · ${st.followerCount}` : ""}
                    </ThemedText>
                  </Pressable>
                  <Pressable
                    testID="shop-message"
                    accessibilityRole="button"
                    onPress={messageShop}
                    style={[styles.shopActionBtn, { backgroundColor: theme.backgroundSecondary, borderWidth: 1, borderColor: theme.cardBorder }]}
                  >
                    <AppIcon name="message-circle" size={16} color={theme.text} />
                    <ThemedText style={{ color: theme.text, fontWeight: "700", fontSize: 13.5 }}>{bn ? "মেসেজ" : "Message"}</ThemedText>
                  </Pressable>
                </View>
              ) : null}
            </View>
            <View style={{ paddingHorizontal: 16, marginBottom: 4 }}>{search}</View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppIcon name="package" size={40} color={theme.textSecondary} />
            <ThemedText style={{ color: theme.textSecondary, marginTop: 8 }}>{bn ? "এই দোকানে এখনো পণ্য নেই" : "No products in this shop yet"}</ThemedText>
          </View>
        }
        renderItem={({ item }) => {
          const r = sellRule(item);
          const out = r.stock !== null && (r.stock <= 0 || r.stock < r.min);
          return (
            <Pressable
              testID={`shop-product-${item.id}`}
              onPress={() => { Haptics.selectionAsync(); navigation.navigate("ProductDetail", (preview ? { product: item, preview: { kind: "product", reasons: previewInfo?.reasons || [] } } : { product: item }) as any); }}
              style={({ pressed }) => [styles.card, { backgroundColor: theme.card, borderColor: theme.cardBorder, transform: [{ scale: pressed ? 0.97 : 1 }] }]}
            >
              <Image source={{ uri: item.image }} style={styles.cardImg} contentFit="cover" />
              {out ? <View style={styles.outTag}><ThemedText style={styles.outText}>{bn ? "স্টক শেষ" : "Out of stock"}</ThemedText></View> : null}
              <View style={{ padding: 10 }}>
                <ThemedText style={{ color: theme.text, fontWeight: "700" }} numberOfLines={2}>{item.name}</ThemedText>
                <ThemedText style={{ color: theme.primary, fontWeight: "800", marginTop: 4 }}>
                  {item.currency}{item.price.toLocaleString("en-IN")}
                  <ThemedText style={{ color: theme.textSecondary, fontSize: 12, fontWeight: "500" }}> {perUnitText(r, bn)}</ThemedText>
                </ThemedText>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );

  function Meta({ icon, text }: { icon: keyof typeof Feather.glyphMap; text: string }) {
    return (
      <View style={styles.meta}>
        <AppIcon name={icon} size={13} color={theme.textSecondary} />
        <ThemedText style={{ color: theme.textSecondary, fontSize: 12.5 }}>{text}</ThemedText>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, paddingBottom: 10 },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  cartBadge: { position: "absolute", top: 1, right: 0, minWidth: 17, height: 17, borderRadius: 9, paddingHorizontal: 4, alignItems: "center", justifyContent: "center" },
  cartBadgeText: { color: "#fff", fontSize: 10, fontWeight: "800", lineHeight: 13 },
  search: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, paddingHorizontal: 12, height: 42, marginBottom: 10 },
  searchInput: { flex: 1, fontSize: 14, height: 42 },
  shopRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 14, borderWidth: 1 },
  banner: { height: 120, overflow: "hidden" },
  shopHead: { alignItems: "center", paddingHorizontal: 16, marginTop: -36, marginBottom: 14 },
  logoRing: { borderWidth: 4, borderRadius: 44 },
  shopActions: { flexDirection: "row", gap: 10, marginTop: 14 },
  shopActionBtn: { flexDirection: "row", alignItems: "center", gap: 7, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 8 },
  meta: { flexDirection: "row", alignItems: "center", gap: 4 },
  card: { flex: 1, maxWidth: "48.5%", borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  cardImg: { width: "100%", aspectRatio: 1 },
  outTag: { position: "absolute", top: 8, left: 8, backgroundColor: "#E5485D", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  outText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  empty: { alignItems: "center", paddingTop: 40, paddingHorizontal: 24 },
  retry: { marginTop: 12, borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8 },
});
