import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  StatusBar,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import BottomTabBar from "../components/BottomTabBar";
import { getInitials, useShop } from "../context/ShopContext";
import { colors } from "../constants/colors";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const TABS = ["Active", "Completed", "Cancelled"];

const STATUS_CONFIG = {
  "On Delivery": {
    pillBg: colors.vanilla,
    dotColor: colors.orange,
    textColor: colors.orangeDeep,
    avatarBg: colors.cream,
    avatarText: colors.orangeDeep,
  },
  Delivered: {
    pillBg: "#DCFCE7",
    dotColor: "#16A34A",
    textColor: "#15803D",
    avatarBg: "#E6F9EE",
    avatarText: colors.tealDeep,
  },
  Cancelled: {
    pillBg: "#FFE5E5",
    dotColor: "#DC2626",
    textColor: "#B43B3B",
    avatarBg: "#FFF0F2",
    avatarText: colors.watermelon,
  },
};

function OrderCard({ order, onTrack, onReorder, onInvoice }) {
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG["On Delivery"];
  const initials = getInitials(order.restaurant);

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={[styles.avatar, { backgroundColor: cfg.avatarBg }]}>
          <Text style={[styles.avatarText, { color: cfg.avatarText }]}>
            {initials}
          </Text>
        </View>

        <View style={styles.restaurantMeta}>
          <Text style={styles.restaurantName} numberOfLines={1}>
            {order.restaurant}
          </Text>
          <Text style={styles.orderSub} numberOfLines={1}>
            #{order.id} · {order.date}
          </Text>
        </View>

        <View style={[styles.statusPill, { backgroundColor: cfg.pillBg }]}>
          <View style={[styles.statusDot, { backgroundColor: cfg.dotColor }]} />
          <Text style={[styles.statusText, { color: cfg.textColor }]}>
            {order.status}
          </Text>
        </View>
      </View>

      <Text style={styles.itemsText} numberOfLines={2}>
        {order.items.join(", ")}
      </Text>

      <View style={styles.divider} />

      <View style={styles.cardBottom}>
        <View>
          <Text style={styles.totalLabel}>Total amount</Text>
          <Text style={styles.totalValue}>₹{order.total}</Text>
        </View>

        {order.status === "On Delivery" ? (
          <TouchableOpacity
            style={styles.primaryActionBtn}
            activeOpacity={0.85}
            onPress={() => onTrack(order)}
          >
            <Ionicons name="add" size={16} color={colors.white} />
            <Text style={styles.primaryActionText}>Track Order</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.actionRow}>
            {order.status === "Delivered" && (
              <TouchableOpacity
                style={styles.secondaryActionBtn}
                activeOpacity={0.75}
                onPress={() => onInvoice(order)}
              >
                <Text style={styles.secondaryActionText}>Invoice</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={
                order.status === "Delivered"
                  ? styles.primaryActionBtn
                  : styles.secondaryActionBtn
              }
              activeOpacity={0.85}
              onPress={() => onReorder(order)}
            >
              <Ionicons
                name="add"
                size={16}
                color={
                  order.status === "Delivered" ? colors.white : colors.orange
                }
              />
              <Text
                style={
                  order.status === "Delivered"
                    ? styles.primaryActionText
                    : styles.secondaryActionText
                }
              >
                Reorder
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

export default function MyOrdersScreen({ navigation }) {
  const { cart, orders, setActiveOrder } = useShop();
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const [tab, setTab] = useState("Active");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const handleTabChange = (newTab) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTab(newTab);
  };

  const tabCounts = useMemo(
    () => ({
      Active: orders.filter((o) => o.status === "On Delivery").length,
      Completed: orders.filter((o) => o.status === "Delivered").length,
      Cancelled: orders.filter((o) => o.status === "Cancelled").length,
    }),
    [orders],
  );

  const searchedOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.restaurant.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        o.items.some((i) => i.toLowerCase().includes(q)),
    );
  }, [orders, searchQuery]);

  const filtered = useMemo(
    () =>
      searchedOrders.filter((o) =>
        tab === "Active"
          ? o.status === "On Delivery"
          : tab === "Completed"
            ? o.status === "Delivered"
            : o.status === "Cancelled",
      ),
    [searchedOrders, tab],
  );

  const historyOrders = useMemo(
    () => searchedOrders.filter((o) => o.status !== "On Delivery"),
    [searchedOrders],
  );

  const handleTrack = (order) => {
    setActiveOrder(order);
    // navigation.navigate("OrderTracking");
  };

  const handleReorder = () => {
    navigation.navigate("Restaurants");
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
        >
          <Ionicons name="arrow-back" size={20} color={colors.ink} />
        </TouchableOpacity>

        <View style={styles.topBarCopy}>
          <Text style={styles.pageTitle}>My Orders</Text>
        </View>

        <TouchableOpacity
          style={styles.searchToggleBtn}
          activeOpacity={0.75}
          onPress={() => {
            setSearchOpen((prev) => !prev);
            if (searchOpen) setSearchQuery("");
          }}
        >
          <Ionicons
            name={searchOpen ? "close" : "search-outline"}
            size={20}
            color={colors.orange}
          />
        </TouchableOpacity>
      </View>

      {searchOpen && (
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={17} color={colors.muted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by restaurant, dish or order ID..."
            placeholderTextColor={colors.muted}
            style={styles.searchInput}
            autoFocus
          />
          {!!searchQuery && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={17} color={colors.muted} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Segmented Tabs */}
      <View style={styles.tabs}>
        {TABS.map((t) => {
          const active = tab === t;
          return (
            <TouchableOpacity
              key={t}
              onPress={() => handleTabChange(t)}
              activeOpacity={0.8}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {t}
              </Text>
              <Text style={[styles.tabCount, active && styles.tabCountActive]}>
                {tabCounts[t]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onTrack={handleTrack}
            onReorder={handleReorder}
            onInvoice={setInvoiceOrder}
          />
        ))}

        {!filtered.length && (
          <View style={styles.emptyCard}>
            <Ionicons name="receipt-outline" size={40} color={colors.teal} />
            <Text style={styles.emptyTitle}>
              No {tab.toLowerCase()} orders found
            </Text>
            <Text style={styles.emptySub}>
              {searchQuery
                ? "Try searching with a different keyword."
                : "Your orders in this section will appear here."}
            </Text>
          </View>
        )}

        {tab === "Active" && historyOrders.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Order History</Text>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => handleTabChange("Completed")}
              >
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </View>

            {historyOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onTrack={handleTrack}
                onReorder={handleReorder}
                onInvoice={setInvoiceOrder}
              />
            ))}
          </>
        )}
      </ScrollView>

      {/* Invoice Modal */}
      <Modal
        visible={!!invoiceOrder}
        transparent
        animationType="fade"
        onRequestClose={() => setInvoiceOrder(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Order Invoice</Text>
              <TouchableOpacity
                onPress={() => setInvoiceOrder(null)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={18} color={colors.ink} />
              </TouchableOpacity>
            </View>

            {invoiceOrder && (
              <>
                <Text style={styles.invoiceMeta}>
                  {invoiceOrder.restaurant} · #{invoiceOrder.id}
                </Text>
                <Text style={styles.invoiceDate}>{invoiceOrder.date}</Text>

                <View style={styles.invoiceDivider} />

                {invoiceOrder.items.map((item, idx) => (
                  <View key={`${item}-${idx}`} style={styles.invoiceRow}>
                    <Text style={styles.invoiceItemText}>{item}</Text>
                  </View>
                ))}

                <View style={styles.invoiceDivider} />

                <View style={styles.invoiceTotalRow}>
                  <Text style={styles.invoiceTotalLabel}>Total Paid</Text>
                  <Text style={styles.invoiceTotalValue}>
                    ₹{invoiceOrder.total}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.modalDoneBtn}
                  activeOpacity={0.85}
                  onPress={() => setInvoiceOrder(null)}
                >
                  <Text style={styles.modalDoneText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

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
    paddingBottom: 14,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  topBarCopy: {
    flex: 1,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.ink,
  },
  pageSubtitle: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  searchToggleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },

  searchWrap: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.ink,
  },

  tabs: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  tabActive: {
    backgroundColor: colors.orange,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
  },
  tabTextActive: {
    color: colors.white,
    fontWeight: "800",
  },
  tabCount: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.muted,
  },
  tabCountActive: {
    color: colors.cream,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 28,
    gap: 12,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.ink,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.orange,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 1,
    shadowColor: colors.ink,
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 13,
    fontWeight: "900",
  },
  restaurantMeta: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.ink,
  },
  orderSub: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  itemsText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 12,
    lineHeight: 17,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  totalLabel: {
    fontSize: 11,
    color: colors.muted,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 2,
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  primaryActionBtn: {
    backgroundColor: colors.orange,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    elevation: 2,
    shadowColor: colors.orangeDeep,
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  primaryActionText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "800",
  },
  secondaryActionBtn: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  secondaryActionText: {
    color: colors.orange,
    fontSize: 12,
    fontWeight: "800",
  },

  emptyCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 28,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.ink,
  },
  emptySub: {
    fontSize: 12,
    color: colors.muted,
    textAlign: "center",
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: colors.ink,
  },
  modalCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  invoiceMeta: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.ink,
  },
  invoiceDate: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  invoiceDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  invoiceRow: {
    paddingVertical: 4,
  },
  invoiceItemText: {
    fontSize: 13,
    color: colors.ink,
    fontWeight: "600",
  },
  invoiceTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  invoiceTotalLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.muted,
  },
  invoiceTotalValue: {
    fontSize: 17,
    fontWeight: "900",
    color: colors.ink,
  },
  modalDoneBtn: {
    marginTop: 18,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  modalDoneText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "800",
  },
});
