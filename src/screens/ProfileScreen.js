import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Switch,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { colors, gradients } from "../constants/colors";
import BottomTabBar from "../components/BottomTabBar";
import { getInitials, useShop } from "../context/ShopContext";

const MY_ACCOUNT = [
  {
    id: "personal",
    icon: "ribbon-outline",
    title: "Personal Details",
    subtitle: "Name, email, phone & verified status",
    route: "EditProfile",
  },
  {
    id: "addresses",
    icon: "location-outline",
    title: "Saved Addresses",
    subtitle: "Home, Office (Tech Park) & 2 others",
    badge: "",
    route: "ManageAddresses",
  },
  {
    id: "payments",
    icon: "wallet-outline",
    title: "Payments & YUDU Pay",
    subtitle: "HDFC ••4821, Google Pay & Y...",
    pillMeta: "₹240 Bal",
  },
  {
    id: "orders",
    icon: "receipt-outline",
    title: "My Orders",
    subtitle: "Track active orders, history & invoices",
    route: "MyOrders",
  },
];

const PREFERENCES = [
  {
    id: "veg",
    icon: "leaf-outline",
    iconColor: colors.teal,
    iconBg: colors.soft,
    title: "Pure Veg Mode",
    subtitle: "Show only vegetarian food & kitchens",
    toggle: true,
  },
  {
    id: "notifications",
    icon: "notifications-outline",
    title: "Notifications",
    subtitle: "Order updates, SMS, exclusive flash deals",
    route: "NotificationPreferences",
  },
  {
    id: "language",
    icon: "shield-checkmark-outline",
    title: "Language & Security",
    subtitle: "English (IN) · Fingerprint Lock Enabled",
    route: "LanguageSecurity",
  },
];

const HELP = [
  {
    id: "help",
    icon: "headset-outline",
    title: "Help Center & Live Chat",
    subtitle: "Instant support for recent deliveries",
    statusDot: "24×7",
    route: "HelpCenter",
  },
  {
    id: "trackRequest",
    icon: "time-outline",
    title: "Track Request",
    subtitle: "Live updates & resolutions",
    route: "TrackRequests",
  },
  {
    id: "raiseComplaint",
    icon: "chatbox-ellipses-outline",
    title: "Raise a Complaint",
    subtitle: "Report missing, wrong or delayed orders",
    route: "RaiseComplaint",
  },
  {
    id: "legal",
    icon: "document-text-outline",
    title: "Legal & Privacy Policy",
    subtitle: "Terms of service, refund rules, user data",
    route: "LegalPrivacy",
  },
];
function SectionLabel({ label }) {
  return <Text style={styles.sectionLabel}>{label}</Text>;
}

function RowItem({ item, onPress, vegOnly, onVegToggle }) {
  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={item.toggle ? 1 : 0.7}
      onPress={item.toggle ? undefined : onPress}
    >
      <View
        style={[
          styles.iconBubble,
          item.iconBg && { backgroundColor: item.iconBg },
        ]}
      >
        <Ionicons
          name={item.icon}
          size={19}
          color={item.iconColor || colors.orange}
        />
      </View>

      <View style={styles.rowContent}>
        <View style={styles.titleRow}>
          <Text style={styles.rowTitle}>{item.title}</Text>
          {!!item.badge && (
            <View style={styles.inlineBadge}>
              <Text style={styles.inlineBadgeText}>{item.badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.rowSubtitle} numberOfLines={1}>
          {item.subtitle}
        </Text>
      </View>

      {item.toggle ? (
        <Switch
          value={vegOnly}
          onValueChange={onVegToggle}
          trackColor={{ false: colors.border, true: colors.orange }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.border}
        />
      ) : (
        <View style={styles.rightMetaWrap}>
          {!!item.pillMeta && (
            <View style={styles.pillMeta}>
              <Text style={styles.pillMetaText}>{item.pillMeta}</Text>
            </View>
          )}
          {!!item.statusDot && (
            <View style={styles.statusDotWrap}>
              <View style={styles.statusDot} />
              <Text style={styles.statusDotText}>{item.statusDot}</Text>
            </View>
          )}
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  const [vegOnly, setVegOnly] = useState(false);
  const {
    cart,
    profile,
    isGoldMember,
  } = useShop();
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const initials = getInitials(profile.name);

  const handleRowPress = (item) => {
    if (item.route) {
      navigation.navigate(item.route);
      return;
    }
    Alert.alert(item.title, item.subtitle);
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out of YuDu?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: () =>
          navigation.reset({ index: 0, routes: [{ name: "Onboarding" }] }),
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />

      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
          >
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Profile</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Profile Card */}
        <LinearGradient
          colors={gradients.warm}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.avatarRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
              <View style={styles.verifiedDot}>
                <Ionicons name="checkmark" size={10} color={colors.white} />
              </View>
            </View>

            <View style={styles.nameBlock}>
              <View style={styles.nameRow}>
                <Text style={styles.heroName}>{profile.name}</Text>
                <Ionicons
                  name="checkmark-circle"
                  size={15}
                  color={colors.aqua}
                />
              </View>
              <Text style={styles.heroPhone}>{profile.phone}</Text>
              <Text style={styles.heroEmail}>{profile.email}</Text>
            </View>

            <TouchableOpacity
              style={styles.editBtn}
              activeOpacity={0.75}
              onPress={() => navigation.navigate("EditProfile")}
            >
              <Ionicons name="pencil-outline" size={12} color={colors.white} />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* {isGoldMember ? (
            <View style={styles.memberBar}>
              <Ionicons name="ribbon-outline" size={14} color={colors.mango} />
              <Text style={styles.memberHighlight}>YUDU GOLD MEMBER</Text>
              <View style={styles.memberDot} />
              <Text style={styles.memberSub}>Top 5% Foodie</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.memberBar}
              activeOpacity={0.85}
              onPress={() => navigation.navigate("YuduMembership")}
            >
              <Ionicons name="ribbon-outline" size={16} color={colors.mango} />
              <Text style={styles.memberHighlight}>
                Upgrade to YUDU GOLD MEMBERSHIP
              </Text>
              <Ionicons name="chevron-forward" size={16} color={colors.white} />
            </TouchableOpacity>
          )} */}

          {isGoldMember ? (
            <View style={styles.goldMemberBadge}>
              <Ionicons name="star" size={14} color="#8A5A00" />
              <Text style={styles.goldMemberText}>YUDU GOLD MEMBER</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.upgradeGoldButton}
              onPress={() => navigation.navigate('YuduMembership')}
            >
              <Ionicons name="star-outline" size={16} color="#8A5A00" />
              <Text style={styles.upgradeGoldText}>
                Upgrade to YUDU GOLD MEMBERSHIP
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#8A5A00" />
            </TouchableOpacity>
          )}


          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>24</Text>
              <Text style={styles.statLabel}>Orders Placed</Text>
            </View>

            <View style={styles.statBox}>
              <Text style={[styles.statNum, { color: colors.aqua }]}>
                ₹1,420
              </Text>
              <Text style={styles.statLabel}>Total Saved</Text>
            </View>

            <View style={styles.statBox}>
              <View style={styles.coinsRow}>
                <Ionicons
                  name="at-circle-outline"
                  size={14}
                  color={colors.mango}
                />
                <Text style={[styles.statNum, { color: colors.mango }]}>
                  350
                </Text>
              </View>
              <Text style={styles.statLabel}>YUDU Coins</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Free Delivery Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerLeft}>
            <View style={styles.bannerIconBox}>
              <Ionicons name="flash" size={18} color={colors.orange} />
            </View>
            <View style={styles.bannerTextWrap}>
              <Text style={styles.bannerTitle}>Unlimited Free Delivery</Text>
              <Text style={styles.bannerSub}>Active on orders over ₹199</Text>
            </View>
          </View>
          <View style={styles.activeChip}>
            <Text style={styles.activeChipText}>ACTIVE</Text>
          </View>
        </View>

        {/* MY ACCOUNT */}
        <SectionLabel label="MY ACCOUNT" />
        <View style={styles.card}>
          {MY_ACCOUNT.map((item, idx) => (
            <View key={item.id}>
              <RowItem item={item} onPress={() => handleRowPress(item)} />
              {idx < MY_ACCOUNT.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        {/* PREFERENCES & SETTINGS */}
        <SectionLabel label="PREFERENCES & SETTINGS" />
        <View style={styles.card}>
          {PREFERENCES.map((item, idx) => (
            <View key={item.id}>
              <RowItem
                item={item}
                vegOnly={vegOnly}
                onVegToggle={setVegOnly}
                onPress={() => handleRowPress(item)}
              />
              {idx < PREFERENCES.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        {/* HELP & ABOUT */}
        <SectionLabel label="HELP & ABOUT" />
        <View style={styles.card}>
          {HELP.map((item, idx) => (
            <View key={item.id}>
              <RowItem item={item} onPress={() => handleRowPress(item)} />
              {idx < HELP.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        {/* <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('TrackRequests')}
        >
          <Ionicons name="receipt-outline" size={20} color={colors.ink} />
          <Text style={styles.menuText}>Track Request</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('RaiseComplaint')}
        >
          <Ionicons name="alert-circle-outline" size={20} color={colors.ink} />
          <Text style={styles.menuText}>Raise a Complaint</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </TouchableOpacity> */}

        {/* Log Out */}
        <TouchableOpacity
          style={styles.logoutBtn}
          activeOpacity={0.75}
          onPress={handleLogout}
        >
          <Ionicons
            name="log-out-outline"
            size={18}
            color={colors.watermelon}
          />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Bottom Tab Bar: Home, Restaurants, Cart, Offers */}
      <BottomTabBar
        navigation={navigation}
        active="Profile"
        cartCount={cartCount}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.soft,
  },

  topBar: {
    backgroundColor: colors.white,
    paddingTop: 46,
    paddingBottom: 12,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.ink,
  },
  topBarActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  topIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  topIconBtnActive: {
    backgroundColor: colors.cream,
    borderColor: colors.vanilla,
  },

  scroll: {
    paddingBottom: 20,
  },

  heroCard: {
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 22,
    padding: 18,
    elevation: 4,
    shadowColor: colors.orangeDeep,
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  avatarText: {
    color: colors.orangeDeep,
    fontWeight: "900",
    fontSize: 19,
  },
  verifiedDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.white,
  },
  nameBlock: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  heroName: {
    color: colors.white,
    fontWeight: "900",
    fontSize: 17,
  },
  heroPhone: {
    color: colors.cream,
    fontSize: 11,
    marginTop: 2,
    fontWeight: "600",
  },
  heroEmail: {
    color: colors.vanilla,
    fontSize: 11,
    marginTop: 1,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.vanilla,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
  },
  editText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: "700",
  },

  memberBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  memberHighlight: {
    color: colors.white,
    fontWeight: "800",
    fontSize: 10,
    letterSpacing: 0.4,
  },
  memberDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.vanilla,
  },
  memberSub: {
    color: colors.vanilla,
    fontWeight: "600",
    fontSize: 10,
  },

  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  coinsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  statNum: {
    color: colors.white,
    fontWeight: "900",
    fontSize: 15,
  },
  statLabel: {
    color: colors.cream,
    fontSize: 9,
    marginTop: 3,
    fontWeight: "600",
  },

  banner: {
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 2,
    shadowColor: colors.ink,
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  bannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  bannerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerTextWrap: {
    marginLeft: 11,
    flex: 1,
  },
  bannerTitle: {
    fontWeight: "800",
    fontSize: 13,
    color: colors.ink,
  },
  bannerSub: {
    fontSize: 10,
    color: colors.muted,
    marginTop: 2,
  },
  activeChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.teal,
    backgroundColor: colors.soft,
  },
  activeChipText: {
    color: colors.teal,
    fontWeight: "900",
    fontSize: 10,
  },

  sectionLabel: {
    marginTop: 18,
    marginBottom: 8,
    marginHorizontal: 20,
    fontSize: 10,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 1,
  },

  card: {
    marginHorizontal: 16,
    backgroundColor: colors.white,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 1,
    shadowColor: colors.ink,
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  rowContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  rowTitle: {
    fontWeight: "700",
    fontSize: 13,
    color: colors.ink,
  },
  rowSubtitle: {
    fontSize: 10,
    color: colors.muted,
    marginTop: 2,
  },
  inlineBadge: {
    backgroundColor: colors.vanilla,
    borderRadius: 9,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  inlineBadgeText: {
    color: colors.orangeDeep,
    fontSize: 10,
    fontWeight: "800",
  },
  rightMetaWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pillMeta: {
    backgroundColor: colors.vanilla,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pillMetaText: {
    color: colors.orangeDeep,
    fontSize: 10,
    fontWeight: "800",
  },
  statusDotWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.teal,
  },
  statusDotText: {
    color: colors.teal,
    fontSize: 10,
    fontWeight: "800",
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 62,
  },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.coral,
  },
  logoutText: {
    color: colors.watermelon,
    fontWeight: "800",
    fontSize: 14,
  },
  goldMemberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFE7A3',
  },

  goldMemberText: {
    color: '#8A5A00',
    fontWeight: '900',
    fontSize: 11,
  },

  upgradeGoldButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 13,
    borderRadius: 12,
    backgroundColor: '#FFF0D2',
    borderWidth: 1,
    borderColor: '#E8C36A',
  },

  upgradeGoldText: {
    flex: 1,
    color: '#8A5A00',
    fontSize: 11,
    fontWeight: '900',
  },
});
