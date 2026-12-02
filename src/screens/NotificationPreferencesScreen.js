import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../constants/colors";
import BottomTabBar from "../components/BottomTabBar";
import { useShop } from "../context/ShopContext";

function PreferenceSwitchRow({
  icon,
  title,
  subtitle,
  badge,
  value,
  onValueChange,
  isLast,
}) {
  return (
    <View style={[styles.row, !isLast && styles.rowDivider]}>
      <View style={styles.iconBubble}>
        <Ionicons name={icon} size={20} color={colors.orange} />
      </View>

      <View style={styles.rowCopy}>
        <View style={styles.titleRow}>
          <Text style={styles.rowTitle}>{title}</Text>
          {!!badge && (
            <View style={styles.hotBadge}>
              <Text style={styles.hotBadgeText}>{badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.orange }}
        thumbColor={colors.white}
        ios_backgroundColor={colors.border}
      />
    </View>
  );
}

function ChannelStatusRow({
  icon,
  title,
  subtitle,
  active,
  activeLabel,
  inactiveLabel,
  onPress,
  isLast,
}) {
  return (
    <TouchableOpacity
      style={[styles.row, !isLast && styles.rowDivider]}
      activeOpacity={0.75}
      onPress={onPress}
    >
      <View style={styles.iconBubble}>
        <Ionicons name={icon} size={20} color={colors.orange} />
      </View>

      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>

      <View
        style={[
          styles.statusPill,
          active ? styles.statusPillActive : styles.statusPillInactive,
        ]}
      >
        <View
          style={[
            styles.statusDot,
            active ? styles.statusDotActive : styles.statusDotInactive,
          ]}
        />
        <Text
          style={[
            styles.statusText,
            active ? styles.statusTextActive : styles.statusTextInactive,
          ]}
        >
          {active ? activeLabel : inactiveLabel}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function NotificationPreferencesScreen({ navigation }) {
  const { cart, profile, notificationPrefs, updateNotificationPrefs } =
    useShop();
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const [prefs, setPrefs] = useState(notificationPrefs);
  const [savedBanner, setSavedBanner] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const toggleField = (key) => {
    setPrefs((current) => ({ ...current, [key]: !current[key] }));
  };

  const handleSave = () => {
    updateNotificationPrefs(prefs);
    setSavedBanner(true);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setSavedBanner(false);
    }, 3000);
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
            <Ionicons name="arrow-back" size={20} color={colors.ink} />
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Notifications</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {savedBanner && (
          <View style={styles.successToast}>
            <Ionicons name="checkmark-circle" size={18} color={colors.teal} />
            <Text style={styles.successToastText}>
              Notification preferences saved!
            </Text>
          </View>
        )}

        {/* Section 1: DELIVERY & ORDER UPDATES */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>
            DELIVERY & ORDER UPDATES
          </Text>
          <Text style={styles.essentialLabel}>Essential</Text>
        </View>

        <View style={styles.card}>
          <PreferenceSwitchRow
            icon="bicycle-outline"
            title="Order Status Alerts"
            subtitle="Real-time live tracking and delivery notifications"
            value={prefs.orderStatusAlerts}
            onValueChange={() => toggleField("orderStatusAlerts")}
          />
          <PreferenceSwitchRow
            icon="call-outline"
            title="Delivery Partner Calls"
            subtitle="Rider calls & SMS arrival alerts"
            value={prefs.deliveryPartnerCalls}
            onValueChange={() => toggleField("deliveryPartnerCalls")}
            isLast
          />
        </View>

        {/* Section 2: OFFERS & PROMOTIONAL ALERTS */}
        <Text style={styles.sectionHeaderSingle}>
          OFFERS & PROMOTIONAL ALERTS
        </Text>

        <View style={styles.card}>
          <PreferenceSwitchRow
            icon="pricetag"
            title="Exclusive Flash Deals"
            badge="HOT"
            subtitle="Special discount drops, weekend feasts & Gold rewards"
            value={prefs.exclusiveFlashDeals}
            onValueChange={() => toggleField("exclusiveFlashDeals")}
          />
          <PreferenceSwitchRow
            icon="restaurant-outline"
            title="Recommendations & Reminders"
            subtitle="Personalized meal picks based on your favorites"
            value={prefs.recommendationsReminders}
            onValueChange={() => toggleField("recommendationsReminders")}
            isLast
          />
        </View>

        {/* Section 3: COMMUNICATION CHANNELS */}
        <Text style={styles.sectionHeaderSingle}>COMMUNICATION CHANNELS</Text>

        <View style={styles.card}>
          <ChannelStatusRow
            icon="notifications"
            title="Push Notifications"
            subtitle="System notifications & status popups"
            active={prefs.pushNotifications}
            activeLabel="ACTIVE"
            inactiveLabel="PAUSED"
            onPress={() => toggleField("pushNotifications")}
          />
          <ChannelStatusRow
            icon="chatbox-ellipses-outline"
            title="SMS Alerts"
            subtitle={profile?.phone || "+91 98888 88910"}
            active={prefs.smsAlerts}
            activeLabel="ENABLED"
            inactiveLabel="DISABLED"
            onPress={() => toggleField("smsAlerts")}
            isLast
          />
        </View>

        {/* Save Preferences Button */}
        <TouchableOpacity
          style={styles.saveBtn}
          activeOpacity={0.85}
          onPress={handleSave}
        >
          <Ionicons name="checkmark" size={18} color={colors.white} />
          <Text style={styles.saveBtnText}>Save Preferences</Text>
        </TouchableOpacity>
      </ScrollView>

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
    gap: 12,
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
    fontWeight: "800",
    color: colors.ink,
  },
  topAvatarBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 28,
  },

  successToast: {
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.teal,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  successToastText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.tealDeep,
    flex: 1,
  },

  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  sectionHeaderTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 0.6,
  },
  essentialLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.orange,
  },
  sectionHeaderSingle: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 0.6,
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 2,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    elevation: 1,
    shadowColor: colors.ink,
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 14,
    gap: 12,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconBubble: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  rowCopy: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.ink,
  },
  rowSubtitle: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 3,
    lineHeight: 15,
  },
  hotBadge: {
    backgroundColor: colors.orange,
    borderRadius: 9,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  hotBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.4,
  },

  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusPillActive: {
    backgroundColor: "#DCFCE7",
  },
  statusPillInactive: {
    backgroundColor: colors.soft,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusDotActive: {
    backgroundColor: "#16A34A",
  },
  statusDotInactive: {
    backgroundColor: colors.muted,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  statusTextActive: {
    color: "#15803D",
  },
  statusTextInactive: {
    color: colors.muted,
  },

  saveBtn: {
    marginTop: 22,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.orange,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    elevation: 3,
    shadowColor: colors.orangeDeep,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  saveBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "900",
  },
});
