import { auroraTitle } from "@/components/AuroraTitle";
import { useI18n } from "@/lib/i18n";
import { tr } from "@/lib/tr";
import React from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigatorScreenParams } from "@react-navigation/native";

import { useAuthStore, MembershipApplication } from "@/lib/authStore";
import { useTheme } from "@/hooks/useTheme";
import { ScreenErrorBoundary } from "@/components/ScreenErrorBoundary";
import LandingScreen from "@/screens/LandingScreen";
import LoginScreen from "@/screens/LoginScreen";
import SignupScreen from "@/screens/SignupScreen";
import OnboardingRoleScreen from "@/screens/OnboardingRoleScreen";
import OnboardingProfileScreen from "@/screens/OnboardingProfileScreen";
import SupportScreen from "@/screens/SupportScreen";
import PostDetailScreen from "@/screens/PostDetailScreen";
import ChatScreen from "@/screens/ChatScreen";
import RfqScreen from "@/screens/RfqScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import ProfileOptionsScreen from "@/screens/ProfileOptionsScreen";
import EditProfileScreen from "@/screens/EditProfileScreen";
import ApplicationDetailScreen from "@/screens/ApplicationDetailScreen";
import ApplicationsListScreen from "@/screens/ApplicationsListScreen";
import ProductDetailScreenBase from "@/screens/ProductDetailScreen";
import CartScreenBase from "@/screens/CartScreen";
import CheckoutScreenBase from "@/screens/CheckoutScreen";
import OrdersScreenBase from "@/screens/OrdersScreen";
import OrderDetailScreenBase from "@/screens/OrderDetailScreen";
import ToolsScreen from "@/screens/ToolsScreen";
import DiseaseDetectorScreen from "@/screens/DiseaseDetectorScreen";
import AIAssistantScreen from "@/screens/AIAssistantScreen";
import VoiceCallScreen from "@/screens/VoiceCallScreen";
import WeatherScreen from "@/screens/WeatherScreen";
import FarmNotesScreen from "@/screens/FarmNotesScreen";
import LandConverterScreen from "@/screens/LandConverterScreen";
import FertilizerCalculatorScreen from "@/screens/FertilizerCalculatorScreen";
import CropCalendarScreen from "@/screens/CropCalendarScreen";
import ProfitCalculatorScreen from "@/screens/ProfitCalculatorScreen";
import FeedCalculatorToolScreen from "@/screens/FeedCalculatorScreen";
import ExpertsScreen from "@/screens/ExpertsScreen";
import UserProfileScreen from "@/screens/UserProfileScreen";
import LikesListScreen from "@/screens/LikesListScreen";
import FollowersScreen from "@/screens/FollowersScreen";
import FollowingScreen from "@/screens/FollowingScreen";
import { PublicUser } from "@/lib/storage";
import {
  CalculateHomeScreen,
  BepariCalculatorScreen,
  AratCalculatorScreen,
  FeedCalculatorScreen,
  FeedMixCalculatorScreen,
  LedgerScreen,
  LedgerEntryScreen,
  HistoryScreen,
  MonthlySummaryScreen,
  CalculateSettingsScreen,
  RecordDetailScreen,
} from "@/screens/calculate";
import MainTabNavigator, { MainTabParamList } from "@/navigation/MainTabNavigator";
import CompanyTabNavigator from "@/navigation/CompanyTabNavigator";
import StoreViewScreenBase from "@/screens/StoreViewScreen";
import ShopPageScreenBase from "@/screens/ShopPageScreen";
import ShopsHomeScreenBase from "@/screens/ShopsHomeScreen";
import SellerOnboardingScreen from "@/screens/SellerOnboardingScreen";
import AddressManagementScreen from "@/screens/AddressManagementScreen";
import PollsScreen from "@/screens/PollsScreen";
import GroupsScreen from "@/screens/GroupsScreen";
import GroupDetailScreen from "@/screens/GroupDetailScreen";
import WishlistScreenBase from "@/screens/WishlistScreen";
import FlashSaleScreen from "@/screens/FlashSaleScreen";
import BadgesScreen from "@/screens/BadgesScreen";
import ExpertQAScreen from "@/screens/ExpertQAScreen";
import WalletScreen from "@/screens/WalletScreen";
import MarketPriceScreen from "@/screens/MarketPriceScreen";
import ProductCompareScreen from "@/screens/ProductCompareScreen";
import AuctionScreen from "@/screens/AuctionScreen";
import BulkOrderScreenBase from "@/screens/BulkOrderScreen";
import DailyTipsScreen from "@/screens/DailyTipsScreen";
import NearbyFarmersScreen from "@/screens/NearbyFarmersScreen";
import DeliveryTrackingScreen from "@/screens/DeliveryTrackingScreen";
import VideoCoursesScreen from "@/screens/VideoCoursesScreen";
import CertificationScreen from "@/screens/CertificationScreen";
import InventoryScreen from "@/screens/InventoryScreen";
import LoanCalculatorScreen from "@/screens/LoanCalculatorScreen";
import EquipmentRentalScreen from "@/screens/EquipmentRentalScreen";
import GovernmentSchemesScreen from "@/screens/GovernmentSchemesScreen";
import SuccessStoriesScreen from "@/screens/SuccessStoriesScreen";
import PodcastsScreen from "@/screens/PodcastsScreen";
import EventsCalendarScreen from "@/screens/EventsCalendarScreen";
import SoilTestingScreen from "@/screens/SoilTestingScreen";
import TransportScreen from "@/screens/TransportScreen";
import EmergencyServicesScreen from "@/screens/EmergencyServicesScreen";
import InsuranceCalculatorScreen from "@/screens/InsuranceCalculatorScreen";
import LaborHiringScreen from "@/screens/LaborHiringScreen";
import ColdStorageScreen from "@/screens/ColdStorageScreen";
import CooperativeScreen from "@/screens/CooperativeScreen";
import WelfareAssociationScreen from "@/screens/WelfareAssociationScreen";
import InternationalFishSummitScreen from "@/screens/InternationalFishSummitScreen";
import SeedFinderScreen from "@/screens/SeedFinderScreen";
import FarmDiaryScreen from "@/screens/FarmDiaryScreen";
import VoiceRoomsScreen from "@/screens/VoiceRoomsScreen";
import VoiceRoomScreen from "@/screens/VoiceRoomScreen";
import VoiceRoomCreateScreen from "@/screens/VoiceRoomCreateScreen";
import StoriesScreen from "@/screens/StoriesScreen";
import NotificationsScreen from "@/screens/NotificationsScreen";
import NotificationOpenScreen from "@/screens/NotificationOpenScreen";
import LeaderboardScreen from "@/screens/LeaderboardScreen";
import UserSearchScreen from "@/screens/UserSearchScreen";
import AnnouncementsScreen from "@/screens/AnnouncementsScreen";
import RewardsScreen from "@/screens/RewardsScreen";
import LiveStreamScreen from "@/screens/LiveStreamScreen";
import TrendingScreen from "@/screens/TrendingScreen";
import ChallengesScreen from "@/screens/ChallengesScreen";
import SavedPostsScreen from "@/screens/SavedPostsScreen";
import MyPostsScreen from "@/screens/MyPostsScreen";
import FeaturedFarmersScreen from "@/screens/FeaturedFarmersScreen";
import KnowledgeWikiScreen from "@/screens/KnowledgeWikiScreen";
import MentorshipScreen from "@/screens/MentorshipScreen";
import CommunityStatsScreen from "@/screens/CommunityStatsScreen";
import DailyCheckInScreen from "@/screens/DailyCheckInScreen";
import FarmToursScreen from "@/screens/FarmToursScreen";
import SkillExchangeScreen from "@/screens/SkillExchangeScreen";
import HelpCenterScreen from "@/screens/HelpCenterScreen";
import CropEncyclopediaScreen from "@/screens/CropEncyclopediaScreen";
import ActivityFeedScreen from "@/screens/ActivityFeedScreen";
import ServicesScreen from "@/screens/ServicesScreen";
import QRScannerScreen from "@/screens/QRScannerScreen";
import FarmAnalyticsScreen from "@/screens/FarmAnalyticsScreen";
import VeterinaryScreen from "@/screens/VeterinaryScreen";
import ContractFarmingScreen from "@/screens/ContractFarmingScreen";
import AgriNewsScreen from "@/screens/AgriNewsScreen";
import PriceAlertScreen from "@/screens/PriceAlertScreen";
import RecipeFinderScreen from "@/screens/RecipeFinderScreen";
import WarehouseScreen from "@/screens/WarehouseScreen";
import QualityTestingScreen from "@/screens/QualityTestingScreen";
import MedicalServicesScreen from "@/screens/MedicalServicesScreen";
import LandServicesScreen from "@/screens/LandServicesScreen";
import WasteManagementScreen from "@/screens/WasteManagementScreen";
import WaterServicesScreen from "@/screens/WaterServicesScreen";
import ElectricityServicesScreen from "@/screens/ElectricityServicesScreen";
import AdminDashboardScreen from "@/screens/AdminDashboardScreen";
import AdminAppScreen from "@/admin/AdminAppScreen";
import SupportChatScreen from "@/screens/SupportChatScreen";
import OfficialChatScreen from "@/screens/OfficialChatScreen";
import SellerAppScreen from "@/screens/seller/SellerAppScreen";
import { getAppVariant } from "@/lib/appVariant";
import SmartFarmingScreen from "@/screens/SmartFarmingScreen";
import WeatherForecastScreen from "@/screens/WeatherForecastScreen";
import MarketPricesScreen from "@/screens/MarketPricesScreen";
import FarmInventoryScreen from "@/screens/FarmInventoryScreen";
import LivestockTrackerScreen from "@/screens/LivestockTrackerScreen";
import ProductTraceabilityScreen from "@/screens/ProductTraceabilityScreen";
import FishEncyclopediaScreen, { Fish } from "@/screens/FishEncyclopediaScreen";
import FishDetailScreen from "@/screens/FishDetailScreen";
import ProductLinkScreenBase from "@/screens/ProductLinkScreen";
import GuestOrderScreenBase from "@/screens/GuestOrderScreen";
import { withMayaScope } from "@/contexts/ThemeScope";
import { MayaColors, mayaPageTitleFont } from "@/constants/mayaTheme";

// Marketplace screens use the Maya-style theme (colours, DM Sans, buttons, thin icons).
// Wrapped once here at module level so the screens never remount.
const ProductDetailScreen = withMayaScope(ProductDetailScreenBase);
const CartScreen = withMayaScope(CartScreenBase);
const CheckoutScreen = withMayaScope(CheckoutScreenBase);
const OrdersScreen = withMayaScope(OrdersScreenBase);
const OrderDetailScreen = withMayaScope(OrderDetailScreenBase);
const StoreViewScreen = withMayaScope(StoreViewScreenBase);
const ShopPageScreen = withMayaScope(ShopPageScreenBase);
const ShopsHomeScreen = withMayaScope(ShopsHomeScreenBase);
const WishlistScreen = withMayaScope(WishlistScreenBase);
const BulkOrderScreen = withMayaScope(BulkOrderScreenBase);
const ProductLinkScreen = withMayaScope(ProductLinkScreenBase);
const GuestOrderScreen = withMayaScope(GuestOrderScreenBase);
import { startLinkCapture, consumeLinks } from "@/lib/deepLinks";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { Product } from "@/screens/MarketScreen";

interface PostAuthor {
  id?: string;
  name: string;
  /** Profile badge (farming category or role). */
  badge?: string;
  avatar?: string;
  initials: string;
  avatarId?: string;
  avatarColor?: string;
  isWelfareMember?: boolean;
}

interface Post {
  id: string;
  author: PostAuthor;
  content: string;
  image?: string;
  tags?: string[];
  likes: number;
  comments: number;
  views: number;
  isLiked: boolean;
  createdAt: string;
  /** Lives on the server: likes and comments are shared and notify the author. */
  shared?: boolean;
  /** Saved by the signed-in user (server posts only). */
  isSaved?: boolean;
  /** Set when the post is a poll. */
  poll?: import("@/lib/feedApi").PostPoll | null;
  /** Set when the post shares a voice room. */
  voiceRoom?: import("@/lib/voiceRoomApi").VoiceRoomCard | null;
}

export type RootStackParamList = {
  Landing: undefined;
  Login: undefined;
  Signup: undefined;
  OnboardingRole: undefined;
  OnboardingProfile: undefined;
  Support: undefined;
  SupportChat: undefined;
  OfficialChat: { account?: string } | undefined;
  Main: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  PostDetail: { postId: string; post: Post; highlightCommentId?: string; scrollToComments?: boolean; commentMissing?: boolean };
  NotificationOpen: { payload: any; markedRead?: boolean };
  Chat: { conversationId: string; userName: string; userInitials: string; userAvatar?: string; isWelfareMember?: boolean; draft?: string };
  Rfq: undefined;
  Settings: { openEditProfile?: boolean } | undefined;
  ProfileOptions: undefined;
  EditProfile: undefined;
  ProductDetail: { product: Product };
  Cart: undefined;
  Checkout: undefined;
  Orders: undefined;
  OrderDetail: { orderId: string };
  Tools: undefined;
  DiseaseDetector: undefined;
  AIAssistant: undefined;
  VoiceCall: undefined;
  Weather: undefined;
  FarmNotes: undefined;
  LandConverter: undefined;
  FertilizerCalculator: undefined;
  CropCalendar: undefined;
  ProfitCalculator: undefined;
  FeedCalculator: undefined;
  Experts: undefined;
  UserProfile: { user: PublicUser };
  LikesList: { postId: string; likesCount: number };
  Followers: { userId: string; userName: string };
  Following: { userId: string; userName: string };
  Calculate: undefined;
  CalculateBepari: undefined;
  CalculateArat: undefined;
  CalculateFeed: undefined;
  CalculateFeedMix: { recordId?: string; openedAt?: number } | undefined;
  CalculateLedger: undefined;
  CalculateLedgerEntry: { id: string | null };
  CalculateHistory: undefined;
  CalculateMonthlySummary: undefined;
  CalculateSettings: undefined;
  CalculateRecordDetail: { id: string };
  CompanyDashboard: undefined;
  StoreView: { companyId: string };
  /** a shop from the server (company shop or seller's shop); no slug = list of all shops */
  ShopPage: { slug?: string } | undefined;
  ProductLink: { productId: string };
  GuestOrder: { orderId?: string; k?: string } | undefined;
  ShopsHome: undefined;
  SellerOnboarding: undefined;
  AddressManagement: undefined;
  Polls: undefined;
  Groups: undefined;
  GroupDetail: { group: any };
  Wishlist: undefined;
  FlashSale: undefined;
  Badges: undefined;
  ExpertQA: undefined;
  Wallet: undefined;
  MarketPrice: undefined;
  ProductCompare: undefined;
  Auction: undefined;
  BulkOrder: undefined;
  DailyTips: undefined;
  NearbyFarmers: undefined;
  DeliveryTracking: undefined;
  VideoCourses: undefined;
  Certification: undefined;
  Inventory: undefined;
  LoanCalculator: undefined;
  EquipmentRental: undefined;
  GovernmentSchemes: undefined;
  SuccessStories: undefined;
  Podcasts: undefined;
  EventsCalendar: undefined;
  SoilTesting: undefined;
  Transport: undefined;
  EmergencyServices: undefined;
  InsuranceCalculator: undefined;
  LaborHiring: undefined;
  ColdStorage: undefined;
  Cooperative: undefined;
  WelfareAssociation: undefined;
  InternationalFishSummit: undefined;
  ApplicationsList: undefined;
  ApplicationDetail: { application: MembershipApplication };
  SeedFinder: undefined;
  FarmDiary: undefined;
  VoiceRooms: undefined;
  VoiceRoom: { roomId: string; room?: any; isHost?: boolean };
  VoiceRoomCreate: undefined;
  Stories: undefined;
  Notifications: { scope?: "market" | "home" } | undefined;
  Leaderboard: undefined;
  UserSearch: undefined;
  Announcements: undefined;
  Rewards: undefined;
  LiveStream: undefined;
  Trending: undefined;
  Challenges: undefined;
  SavedPosts: undefined;
  MyPosts: undefined;
  FeaturedFarmers: undefined;
  KnowledgeWiki: undefined;
  Mentorship: undefined;
  CommunityStats: undefined;
  DailyCheckIn: undefined;
  FarmTours: undefined;
  SkillExchange: undefined;
  HelpCenter: undefined;
  CropEncyclopedia: undefined;
  ActivityFeed: undefined;
  Services: undefined;
  QRScanner: undefined;
  FarmAnalytics: undefined;
  Veterinary: undefined;
  ContractFarming: undefined;
  AgriNews: undefined;
  PriceAlert: undefined;
  RecipeFinder: undefined;
  Warehouse: undefined;
  QualityTesting: undefined;
  MedicalServices: undefined;
  LandServices: undefined;
  WasteManagement: undefined;
  WaterServices: undefined;
  ElectricityServices: undefined;
  AdminDashboard: undefined;
  AdminApp: { openThread?: string } | undefined;
  SellerApp: undefined;
  SmartFarming: undefined;
  WeatherForecast: undefined;
  MarketPrices: undefined;
  FarmInventory: undefined;
  LivestockTracker: undefined;
  ProductTraceability: undefined;
  FishEncyclopedia: undefined;
  FishDetail: { fish: Fish };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  // re-render every screen title when the language changes (Bangla <-> English)
  const language = useI18n((st) => st.language);
  const screenOptions = useScreenOptions();
  const { isAuthenticated, isLoading, onboardingComplete } = useAuthStore();
  const variant = getAppVariant();
  const { theme, isDark } = useTheme();
  // Native header for the marketplace screens that show one (cart, checkout, orders...).
  const maya = MayaColors[isDark ? "dark" : "light"];
  const mayaHeader = {
    headerStyle: { backgroundColor: maya.backgroundRoot },
    headerTintColor: maya.text,
    // Same page-title style as every other page (Anton; Hind Siliguri Bold for Bangla).
    headerTitleStyle: { ...mayaPageTitleFont(language, "stack"), color: maya.text },
    headerShadowVisible: false,
  } as const;

  // Shared shop / product / order links (/shop/<slug>, /product/<id>, /order/<id>) open without an account.
  React.useEffect(() => {
    if (isLoading || variant !== "main") return;
    startLinkCapture();
    return consumeLinks();
  }, [isLoading, isAuthenticated, onboardingComplete, variant]);

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={screenOptions}
      screenLayout={({ children, route, navigation }) => (
        <ScreenErrorBoundary
          screenName={route.name}
          onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined}
        >
          {children}
        </ScreenErrorBoundary>
      )}
    >
      {!isAuthenticated ? (
        <>
          {variant === "admin" ? (
            // Admin app: open straight on the sign-in screen (the first screen is the start screen).
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          ) : null}
          <Stack.Screen
            name="Landing"
            component={LandingScreen}
            options={{ headerShown: false }}
          />
          {variant !== "admin" ? (
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
          ) : null}
          <Stack.Screen
            name="Signup"
            component={SignupScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Support"
            component={SupportScreen}
            options={{
              headerTitle: "",
              headerBackTitle: tr("Back"),
            }}
          />
          {variant === "main" ? (
            // Guest shopping: browse shops, open shared links and buy without an account.
            <>
              <Stack.Screen name="ShopPage" component={ShopPageScreen} options={{ ...mayaHeader, headerShown: false }} />
              <Stack.Screen name="ProductLink" component={ProductLinkScreen} options={{ ...mayaHeader, headerShown: false }} />
              <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ ...mayaHeader, headerShown: false }} />
              <Stack.Screen name="Cart" component={CartScreen} options={{ ...mayaHeader, headerTitle: auroraTitle(tr("My Cart")), headerBackTitle: tr("Back") }} />
              <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ ...mayaHeader, headerTitle: auroraTitle(tr("Checkout")), headerBackTitle: "Cart", headerTransparent: false }} />
              <Stack.Screen name="GuestOrder" component={GuestOrderScreen} options={{ ...mayaHeader, headerShown: false }} />
            </>
          ) : null}
        </>
      ) : !onboardingComplete && variant === "main" ? (
        <>
          <Stack.Screen
            name="OnboardingRole"
            component={OnboardingRoleScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="OnboardingProfile"
            component={OnboardingProfileScreen}
            options={{ headerShown: false }}
          />
        </>
      ) : (
        <>
          {variant === "seller" ? (
            <Stack.Screen name="SellerApp" component={SellerAppScreen} options={{ headerShown: false, title: "Seller Hub" }} />
          ) : null}
          {variant === "admin" ? (
            <Stack.Screen name="AdminApp" component={AdminAppScreen} options={{ headerShown: false, title: "Farmers Admin" }} />
          ) : null}
          <Stack.Screen
            name="Main"
            component={MainTabNavigator}
            options={{ headerShown: false }}
          />
          {variant !== "seller" ? (
            <Stack.Screen name="SellerApp" component={SellerAppScreen} options={{ headerShown: false, title: "Seller Hub" }} />
          ) : null}
          {variant !== "admin" ? (
            <Stack.Screen name="AdminApp" component={AdminAppScreen} options={{ headerShown: false, title: "Farmers Admin" }} />
          ) : null}
          <Stack.Screen name="SupportChat" component={SupportChatScreen} options={{ headerShown: false, title: "Help" }} />
          <Stack.Screen name="OfficialChat" component={OfficialChatScreen} options={{ headerShown: false, title: "Official" }} />
          <Stack.Screen
            name="PostDetail"
            component={PostDetailScreen}
            options={{
              headerTitle: auroraTitle(tr("Post")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Chat"
            component={ChatScreen}
            options={({ route }) => ({
              headerTitle: auroraTitle(route.params.userName),
              headerBackTitle: tr("Back"),
              headerTransparent: false,
            })}
          />
          <Stack.Screen
            name="Rfq"
            component={RfqScreen}
            options={{
              headerTitle: auroraTitle(tr("RFQ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ProfileOptions"
            component={ProfileOptionsScreen}
            options={{
              headerTitle: auroraTitle(tr("Profile")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="EditProfile"
            component={EditProfileScreen}
            options={{
              headerTitle: auroraTitle(tr("Edit profile")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              headerTitle: auroraTitle(tr("Settings")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ProductDetail"
            component={ProductDetailScreen}
            options={{ ...mayaHeader,
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="Cart"
            component={CartScreen}
            options={{ ...mayaHeader,
              headerTitle: auroraTitle(tr("My Cart")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Checkout"
            component={CheckoutScreen}
            options={{ ...mayaHeader,
              headerTitle: auroraTitle(tr("Checkout")),
              headerBackTitle: "Cart",
              headerTransparent: false,
            }}
          />
          <Stack.Screen
            name="Orders"
            component={OrdersScreen}
            options={{ ...mayaHeader,
              headerTitle: auroraTitle(tr("My Orders")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen name="NotificationOpen" component={NotificationOpenScreen} options={{ headerTitle: auroraTitle(tr("Notification")), headerBackTitle: tr("Back") }} />
          <Stack.Screen
            name="OrderDetail"
            component={OrderDetailScreen}
            options={{ ...mayaHeader,
              headerTitle: auroraTitle(tr("Order Details")),
              headerBackTitle: "Orders",
            }}
          />
          <Stack.Screen
            name="Tools"
            component={ToolsScreen}
            options={{
              headerTitle: auroraTitle(tr("Tools")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="DiseaseDetector"
            component={DiseaseDetectorScreen}
            options={{
              headerTitle: auroraTitle(tr("Disease Detector")),
              headerBackTitle: "Tools",
            }}
          />
          <Stack.Screen
            name="AIAssistant"
            component={AIAssistantScreen}
            options={{
              headerTitle: auroraTitle(tr("AI কৃষি সহায়ক")),
              headerBackTitle: "Tools",
            }}
          />
          <Stack.Screen
            name="VoiceCall"
            component={VoiceCallScreen}
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="Weather"
            component={WeatherScreen}
            options={{
              headerTitle: auroraTitle(tr("আবহাওয়া")),
              headerBackTitle: "Tools",
            }}
          />
          <Stack.Screen
            name="FarmNotes"
            component={FarmNotesScreen}
            options={{
              headerTitle: auroraTitle(tr("ফার্ম নোটস")),
              headerBackTitle: "Tools",
            }}
          />
          <Stack.Screen
            name="LandConverter"
            component={LandConverterScreen}
            options={{
              headerTitle: auroraTitle(tr("জমি পরিমাপ")),
              headerBackTitle: "Tools",
            }}
          />
          <Stack.Screen
            name="FertilizerCalculator"
            component={FertilizerCalculatorScreen}
            options={{
              headerTitle: auroraTitle(tr("সার হিসাব")),
              headerBackTitle: "Tools",
            }}
          />
          <Stack.Screen
            name="CropCalendar"
            component={CropCalendarScreen}
            options={{
              headerTitle: auroraTitle(tr("ফসল ক্যালেন্ডার")),
              headerBackTitle: "Tools",
            }}
          />
          <Stack.Screen
            name="ProfitCalculator"
            component={ProfitCalculatorScreen}
            options={{
              headerTitle: auroraTitle(tr("লাভ-ক্ষতি হিসাব")),
              headerBackTitle: "Tools",
            }}
          />
          <Stack.Screen
            name="FeedCalculator"
            component={FeedCalculatorToolScreen}
            options={{
              headerTitle: auroraTitle(tr("খাদ্য হিসাব")),
              headerBackTitle: "Tools",
            }}
          />
          <Stack.Screen
            name="Experts"
            component={ExpertsScreen}
            options={{
              headerTitle: auroraTitle(tr("Experts")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="UserProfile"
            component={UserProfileScreen}
            options={({ route }) => ({
              headerTitle: auroraTitle(route.params.user.name),
              headerBackTitle: tr("Back"),
            })}
          />
          <Stack.Screen
            name="LikesList"
            component={LikesListScreen}
            options={{
              headerTitle: auroraTitle(tr("লাইক করেছেন")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Followers"
            component={FollowersScreen}
            options={{
              headerTitle: auroraTitle(tr("ফলোয়ার্স")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Following"
            component={FollowingScreen}
            options={{
              headerTitle: auroraTitle(tr("ফলোয়িং")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Calculate"
            component={CalculateHomeScreen}
            options={{
              headerTitle: auroraTitle(tr("ক্যালকুলেট")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CalculateBepari"
            component={BepariCalculatorScreen}
            options={{
              headerTitle: auroraTitle(tr("ব্যাপারী ক্যালকুলেটর")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CalculateArat"
            component={AratCalculatorScreen}
            options={{
              headerTitle: auroraTitle(tr("আড়ত ক্যালকুলেটর")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CalculateFeed"
            component={FeedCalculatorScreen}
            options={{
              headerTitle: auroraTitle(tr("খাদ্য ক্যালকুলেটর")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CalculateFeedMix"
            component={FeedMixCalculatorScreen}
            options={{
              headerTitle: auroraTitle(tr("খাদ্য তৈরির ক্যালকুলেটর")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CalculateLedger"
            component={LedgerScreen}
            options={{
              headerTitle: auroraTitle(tr("খাতা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CalculateLedgerEntry"
            component={LedgerEntryScreen}
            options={{
              headerTitle: auroraTitle(tr("হিসাব এন্ট্রি")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CalculateHistory"
            component={HistoryScreen}
            options={{
              headerTitle: auroraTitle(tr("ইতিহাস")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CalculateMonthlySummary"
            component={MonthlySummaryScreen}
            options={{
              headerTitle: auroraTitle(tr("মাসিক সারাংশ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CalculateSettings"
            component={CalculateSettingsScreen}
            options={{
              headerTitle: auroraTitle(tr("সেটিংস")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CalculateRecordDetail"
            component={RecordDetailScreen}
            options={{
              headerTitle: auroraTitle(tr("হিসাব বিবরণ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CompanyDashboard"
            component={CompanyTabNavigator}
            options={{
              headerTitle: auroraTitle(tr("ভেন্ডর ড্যাশবোর্ড")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="AdminDashboard"
            component={AdminDashboardScreen}
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="SmartFarming"
            component={SmartFarmingScreen}
            options={{
              headerTitle: auroraTitle(tr("স্মার্ট ফার্মিং")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="WeatherForecast"
            component={WeatherForecastScreen}
            options={{
              headerTitle: auroraTitle(tr("আবহাওয়া পূর্বাভাস")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="MarketPrices"
            component={MarketPricesScreen}
            options={{
              headerTitle: auroraTitle(tr("বাজার দর")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="FarmInventory"
            component={FarmInventoryScreen}
            options={{
              headerTitle: auroraTitle(tr("ইনভেন্টরি")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="LivestockTracker"
            component={LivestockTrackerScreen}
            options={{
              headerTitle: auroraTitle(tr("পশু ট্র্যাকার")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ProductTraceability"
            component={ProductTraceabilityScreen}
            options={{
              headerTitle: auroraTitle(tr("পণ্য ট্রেসেবিলিটি")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="StoreView"
            component={StoreViewScreen}
            options={{ ...mayaHeader,
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="ShopPage"
            component={ShopPageScreen}
            options={{ ...mayaHeader,
              headerShown: false,
            }}
          />
          <Stack.Screen name="ProductLink" component={ProductLinkScreen} options={{ ...mayaHeader, headerShown: false }} />
          <Stack.Screen name="GuestOrder" component={GuestOrderScreen} options={{ ...mayaHeader, headerShown: false }} />
          <Stack.Screen
            name="ShopsHome"
            component={ShopsHomeScreen}
            options={{ ...mayaHeader,
              headerTitle: auroraTitle(tr("দোকান সমূহ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="SellerOnboarding"
            component={SellerOnboardingScreen}
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="AddressManagement"
            component={AddressManagementScreen}
            options={{
              headerTitle: auroraTitle(tr("ঠিকানা ম্যানেজমেন্ট")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Polls"
            component={PollsScreen}
            options={{
              headerTitle: auroraTitle(tr("পোল ও সার্ভে")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Groups"
            component={GroupsScreen}
            options={{
              headerTitle: auroraTitle(tr("গ্রুপ ও ফোরাম")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="GroupDetail"
            component={GroupDetailScreen}
            options={({ route }) => ({
              headerTitle: auroraTitle(route.params.group).name,
              headerBackTitle: tr("Back"),
            })}
          />
          <Stack.Screen
            name="Wishlist"
            component={WishlistScreen}
            options={{ ...mayaHeader,
              headerTitle: auroraTitle(tr("উইশলিস্ট")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="FlashSale"
            component={FlashSaleScreen}
            options={{
              headerTitle: auroraTitle(tr("ফ্ল্যাশ সেল")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Badges"
            component={BadgesScreen}
            options={{
              headerTitle: auroraTitle(tr("অ্যাচিভমেন্ট ব্যাজ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ExpertQA"
            component={ExpertQAScreen}
            options={{
              headerTitle: auroraTitle(tr("এক্সপার্ট Q&A")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Wallet"
            component={WalletScreen}
            options={{
              headerTitle: auroraTitle(tr("ওয়ালেট")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="MarketPrice"
            component={MarketPriceScreen}
            options={{
              headerTitle: auroraTitle(tr("বাজার দর")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ProductCompare"
            component={ProductCompareScreen}
            options={{
              headerTitle: auroraTitle(tr("পণ্য তুলনা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Auction"
            component={AuctionScreen}
            options={{
              headerTitle: auroraTitle(tr("নিলাম")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="BulkOrder"
            component={BulkOrderScreen}
            options={{ ...mayaHeader,
              headerTitle: auroraTitle(tr("বাল্ক অর্ডার")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="DailyTips"
            component={DailyTipsScreen}
            options={{
              headerTitle: auroraTitle(tr("দৈনিক টিপস")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="NearbyFarmers"
            component={NearbyFarmersScreen}
            options={{
              headerTitle: auroraTitle(tr("কাছের কৃষক ও দোকান")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="DeliveryTracking"
            component={DeliveryTrackingScreen}
            options={{
              headerTitle: auroraTitle(tr("ডেলিভারি ট্র্যাকিং")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="VideoCourses"
            component={VideoCoursesScreen}
            options={{
              headerTitle: auroraTitle(tr("ভিডিও কোর্স")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Certification"
            component={CertificationScreen}
            options={{
              headerTitle: auroraTitle(tr("সার্টিফিকেশন")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Inventory"
            component={InventoryScreen}
            options={{
              headerTitle: auroraTitle(tr("ইনভেন্টরি ম্যানেজমেন্ট")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="LoanCalculator"
            component={LoanCalculatorScreen}
            options={{
              headerTitle: auroraTitle(tr("ঋণ ক্যালকুলেটর")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="EquipmentRental"
            component={EquipmentRentalScreen}
            options={{
              headerTitle: auroraTitle(tr("যন্ত্রপাতি ভাড়া")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="GovernmentSchemes"
            component={GovernmentSchemesScreen}
            options={{
              headerTitle: auroraTitle(tr("সরকারি প্রকল্প")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="SuccessStories"
            component={SuccessStoriesScreen}
            options={{
              headerTitle: auroraTitle(tr("সফলতার গল্প")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Podcasts"
            component={PodcastsScreen}
            options={{
              headerTitle: auroraTitle(tr("পডকাস্ট")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="EventsCalendar"
            component={EventsCalendarScreen}
            options={{
              headerTitle: auroraTitle(tr("ইভেন্ট ক্যালেন্ডার")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="SoilTesting"
            component={SoilTestingScreen}
            options={{
              headerTitle: auroraTitle(tr("মাটি পরীক্ষা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Transport"
            component={TransportScreen}
            options={{
              headerTitle: auroraTitle(tr("পরিবহন সেবা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="EmergencyServices"
            component={EmergencyServicesScreen}
            options={{
              headerTitle: auroraTitle(tr("জরুরি সেবা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="InsuranceCalculator"
            component={InsuranceCalculatorScreen}
            options={{
              headerTitle: auroraTitle(tr("বীমা ক্যালকুলেটর")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="LaborHiring"
            component={LaborHiringScreen}
            options={{
              headerTitle: auroraTitle(tr("শ্রমিক নিয়োগ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ColdStorage"
            component={ColdStorageScreen}
            options={{
              headerTitle: auroraTitle(tr("হিমাগার")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Cooperative"
            component={CooperativeScreen}
            options={{
              headerTitle: auroraTitle(tr("সমবায় সমিতি")),
            }}
          />
          <Stack.Screen
            name="WelfareAssociation"
            component={WelfareAssociationScreen}
            options={{
              headerTitle: auroraTitle(tr("মৎস্য কল্যাণ সমিতি")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="InternationalFishSummit"
            component={InternationalFishSummitScreen}
            options={{
              headerTitle: auroraTitle(tr("ইন্টারন্যাশনাল মৎস্য সামিট")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ApplicationsList"
            component={ApplicationsListScreen}
            options={{
              headerTitle: auroraTitle(tr("আবেদনসমূহ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ApplicationDetail"
            component={ApplicationDetailScreen}
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="SeedFinder"
            component={SeedFinderScreen}
            options={{
              headerTitle: auroraTitle(tr("বীজ খুঁজুন")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="FarmDiary"
            component={FarmDiaryScreen}
            options={{
              headerTitle: auroraTitle(tr("খামার ডায়েরি")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="VoiceRooms"
            component={VoiceRoomsScreen}
            options={{
              headerTitle: auroraTitle(tr("ভয়েস রুম")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="VoiceRoom"
            component={VoiceRoomScreen}
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="VoiceRoomCreate"
            component={VoiceRoomCreateScreen}
            options={{
              headerTitle: auroraTitle(tr("New Room")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Stories"
            component={StoriesScreen}
            options={{
              headerTitle: auroraTitle(tr("স্টোরি")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Notifications"
            component={NotificationsScreen}
            options={{
              headerTitle: auroraTitle(tr("নোটিফিকেশন")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Leaderboard"
            component={LeaderboardScreen}
            options={{
              headerTitle: auroraTitle(tr("লিডারবোর্ড")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="UserSearch"
            component={UserSearchScreen}
            options={{
              headerTitle: auroraTitle(tr("ব্যবহারকারী খুঁজুন")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Announcements"
            component={AnnouncementsScreen}
            options={{
              headerTitle: auroraTitle(tr("ঘোষণা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Rewards"
            component={RewardsScreen}
            options={{
              headerTitle: auroraTitle(tr("রিওয়ার্ড")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="LiveStream"
            component={LiveStreamScreen}
            options={{
              headerTitle: auroraTitle(tr("লাইভ স্ট্রিম")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Trending"
            component={TrendingScreen}
            options={{
              headerTitle: auroraTitle(tr("ট্রেন্ডিং")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Challenges"
            component={ChallengesScreen}
            options={{
              headerTitle: auroraTitle(tr("চ্যালেঞ্জ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="SavedPosts"
            component={SavedPostsScreen}
            options={{
              headerTitle: auroraTitle(tr("সেভ করা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="MyPosts"
            component={MyPostsScreen}
            options={{
              headerTitle: auroraTitle(tr("আমার পোস্ট")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="FeaturedFarmers"
            component={FeaturedFarmersScreen}
            options={{
              headerTitle: auroraTitle(tr("ফিচার্ড কৃষক")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="KnowledgeWiki"
            component={KnowledgeWikiScreen}
            options={{
              headerTitle: auroraTitle(tr("জ্ঞানভাণ্ডার")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Mentorship"
            component={MentorshipScreen}
            options={{
              headerTitle: auroraTitle(tr("মেন্টরশিপ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CommunityStats"
            component={CommunityStatsScreen}
            options={{
              headerTitle: auroraTitle(tr("কমিউনিটি স্ট্যাটস")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="DailyCheckIn"
            component={DailyCheckInScreen}
            options={{
              headerTitle: auroraTitle(tr("দৈনিক চেক-ইন")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="FarmTours"
            component={FarmToursScreen}
            options={{
              headerTitle: auroraTitle(tr("ফার্ম ট্যুর")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="SkillExchange"
            component={SkillExchangeScreen}
            options={{
              headerTitle: auroraTitle(tr("দক্ষতা বিনিময়")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="HelpCenter"
            component={HelpCenterScreen}
            options={{
              headerTitle: auroraTitle(tr("সাহায্য কেন্দ্র")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="CropEncyclopedia"
            component={CropEncyclopediaScreen}
            options={{
              headerTitle: auroraTitle(tr("ফসল বিশ্বকোষ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ActivityFeed"
            component={ActivityFeedScreen}
            options={{
              headerTitle: auroraTitle(tr("অ্যাক্টিভিটি")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Services"
            component={ServicesScreen}
            options={{
              headerTitle: auroraTitle(tr("সেবা সমূহ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="QRScanner"
            component={QRScannerScreen}
            options={{
              headerTitle: auroraTitle(tr("QR স্ক্যানার")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="FarmAnalytics"
            component={FarmAnalyticsScreen}
            options={{
              headerTitle: auroraTitle(tr("ফার্ম অ্যানালিটিক্স")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Veterinary"
            component={VeterinaryScreen}
            options={{
              headerTitle: auroraTitle(tr("পশু চিকিৎসা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ContractFarming"
            component={ContractFarmingScreen}
            options={{
              headerTitle: auroraTitle(tr("চুক্তিভিত্তিক চাষ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="AgriNews"
            component={AgriNewsScreen}
            options={{
              headerTitle: auroraTitle(tr("কৃষি সংবাদ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="PriceAlert"
            component={PriceAlertScreen}
            options={{
              headerTitle: auroraTitle(tr("মূল্য সতর্কতা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="RecipeFinder"
            component={RecipeFinderScreen}
            options={{
              headerTitle: auroraTitle(tr("রেসিপি খুঁজুন")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="Warehouse"
            component={WarehouseScreen}
            options={{
              headerTitle: auroraTitle(tr("গুদাম খুঁজুন")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="QualityTesting"
            component={QualityTestingScreen}
            options={{
              headerTitle: auroraTitle(tr("গুণমান পরীক্ষা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="MedicalServices"
            component={MedicalServicesScreen}
            options={{
              headerTitle: auroraTitle(tr("স্বাস্থ্য সেবা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="LandServices"
            component={LandServicesScreen}
            options={{
              headerTitle: auroraTitle(tr("ভূমি সেবা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="WasteManagement"
            component={WasteManagementScreen}
            options={{
              headerTitle: auroraTitle(tr("বর্জ্য ব্যবস্থাপনা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="WaterServices"
            component={WaterServicesScreen}
            options={{
              headerTitle: auroraTitle(tr("পানি সেবা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="ElectricityServices"
            component={ElectricityServicesScreen}
            options={{
              headerTitle: auroraTitle(tr("বিদ্যুৎ সেবা")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="FishEncyclopedia"
            component={FishEncyclopediaScreen}
            options={{
              headerTitle: auroraTitle(tr("মাছ চাষ")),
              headerBackTitle: tr("Back"),
            }}
          />
          <Stack.Screen
            name="FishDetail"
            component={FishDetailScreen}
            options={{
              headerTitle: auroraTitle(tr("মাছের বিবরণ")),
              headerBackTitle: tr("Back"),
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
