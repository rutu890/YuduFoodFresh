
import React, { useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  Animated,
  Easing,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import AppHeader from '../components/AppHeader';
import PrimaryButton from '../components/PrimaryButton';
import { useShop } from '../context/ShopContext';
import { colors } from '../constants/colors';
import { resolveOrderItems } from '../context/ShopContext';

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`;

const getStatusInfo = (status = '') => {
  const normalized = status.toLowerCase();

  if (normalized.includes('deliver')) {
    return {
      label: 'Delivered',
      icon: 'checkmark-circle',
      color: colors.teal,
      background: colors.aqua,
    };
  }

  if (normalized.includes('cancel')) {
    return {
      label: 'Cancelled',
      icon: 'close-circle',
      color: colors.coral,
      background: colors.cream,
    };
  }

  if (normalized.includes('prepar')) {
    return {
      label: 'Preparing',
      icon: 'restaurant',
      color: colors.orangeDeep,
      background: colors.vanilla,
    };
  }

  return {
    label: status || 'Confirmed',
    icon: 'bicycle',
    color: colors.orangeDeep,
    background: colors.cream,
  };
};

function OrderCard({ order, index, onReorder, onTrack }) {
  const entrance = useRef(new Animated.Value(0)).current;
  const resolvedItems = resolveOrderItems(order);
  const status = getStatusInfo(order.status);

  useEffect(() => {
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: 350,
      delay: Math.min(index * 70, 280),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start();
    return () => animation.stop();
  }, [entrance, index]);

  const itemSummary = resolvedItems.length
    ? resolvedItems
        .map((item) => `${item.quantity} × ${item.name}`)
        .join(', ')
    : 'Items unavailable in current menu';

  return (
    <Animated.View
      style={[
        styles.orderCard,
        {
          opacity: entrance,
          transform: [
            {
              translateY: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [16, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.restaurantIcon}>
          <Ionicons name="restaurant-outline" size={21} color={colors.orangeDeep} />
        </View>

        <View style={styles.restaurantInfo}>
          <Text style={styles.restaurantName}>
            {order.restaurant || 'YUDU Food'}
          </Text>
          <Text style={styles.orderDate}>{order.date || 'Order date unavailable'}</Text>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: status.background }]}>
          <Ionicons name={status.icon} size={13} color={status.color} />
          <Text style={[styles.statusText, { color: status.color }]}>
            {status.label}
          </Text>
        </View>
      </View>

      <View style={styles.orderMeta}>
        <Text style={styles.orderId}>Order #{order.id}</Text>
        <Text style={styles.orderTotal}>{formatCurrency(order.total)}</Text>
      </View>

      <Text style={styles.itemsText} numberOfLines={3}>
        {itemSummary}
      </Text>

      <View style={styles.cardDivider} />

      <View style={styles.actions}>
        {order.status?.toLowerCase().includes('deliver') ||
        order.status?.toLowerCase().includes('delivery') ||
        order.status?.toLowerCase().includes('on delivery') ? (
          <Pressable
            onPress={() => onTrack(order)}
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="navigate-outline" size={17} color={colors.tealDeep} />
            <Text style={styles.secondaryButtonText}>Track order</Text>
          </Pressable>
        ) : (
          <View style={styles.orderAgainHint}>
            <Ionicons name="receipt-outline" size={16} color={colors.muted} />
            <Text style={styles.hintText}>Order details</Text>
          </View>
        )}

        <Pressable
          onPress={() => onReorder(order)}
          style={({ pressed }) => [
            styles.reorderButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="refresh-outline" size={17} color={colors.white} />
          <Text style={styles.reorderText}>Reorder</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

export default function MyOrdersScreen({ navigation }) {
  const { orders = [], addItemsToCart, setActiveOrder } = useShop();
  const headerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerOpacity, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [headerOpacity]);

  const handleReorder = useCallback(
    (order) => {
      const result = addItemsToCart(order.items || []);

      if (!result || result.added === 0) {
        Alert.alert(
          'Unable to reorder',
          'We could not match this order’s items with the current menu. Some older demo items may no longer be available.'
        );
        return;
      }

      const message =
        `${result.added} item${result.added === 1 ? '' : 's'} added to your cart.` +
        (result.skipped
          ? ` ${result.skipped} item${result.skipped === 1 ? '' : 's'} could not be matched to the current menu.`
          : '');

      Alert.alert('Added to cart', message, [
        { text: 'Continue shopping', style: 'cancel' },
        {
          text: 'Okay',
          onPress: () => {
            // Optional: navigate to your cart route if your navigator has one.
            // navigation.navigate('Cart');
          },
        },
      ]);
    },
    [addItemsToCart]
  );

  const handleTrack = useCallback(
    (order) => {
      setActiveOrder(order);
      navigation.navigate('OrderTracking');
    },
    [navigation, setActiveOrder]
  );

  const renderOrder = ({ item, index }) => (
    <OrderCard
      order={item}
      index={index}
      onReorder={handleReorder}
      onTrack={handleTrack}
    />
  );

  return (
    <View style={styles.screen}>
      <AppHeader
        title="My Orders"
        subtitle="Your delicious moments, all in one place"
        navigation={navigation}
      />

      <Animated.View style={[styles.intro, { opacity: headerOpacity }]}>
        <View style={styles.introIcon}>
          <Ionicons name="receipt" size={22} color={colors.orangeDeep} />
        </View>
        <View style={styles.introCopy}>
          <Text style={styles.introTitle}>Order history</Text>
          <Text style={styles.introSubtitle}>
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed
          </Text>
        </View>
      </Animated.View>

      <FlatList
        data={orders}
        keyExtractor={(item, index) => String(item.id || index)}
        renderItem={renderOrder}
        contentContainerStyle={[
          styles.listContent,
          !orders.length && styles.emptyListContent,
        ]}
        showsVerticalScrollIndicator={false}
        initialNumToRender={5}
        windowSize={7}
        removeClippedSubviews
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="fast-food-outline" size={42} color={colors.orange} />
            </View>
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptyText}>
              Your delicious discoveries will show up here after your first order.
            </Text>
            <PrimaryButton
              title="Explore restaurants"
              onPress={() => navigation.navigate('Home')}
              style={styles.emptyButton}
            />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
    paddingTop: 42,
  },
  intro: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.white,
  },
  introIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.vanilla,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introCopy: {
    marginLeft: 12,
  },
  introTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '900',
  },
  introSubtitle: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  orderCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 15,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  restaurantIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restaurantInfo: {
    flex: 1,
    marginLeft: 10,
  },
  restaurantName: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '900',
  },
  orderDate: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },
  orderMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  orderId: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  orderTotal: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '900',
  },
  itemsText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.cream,
  },
  secondaryButtonText: {
    color: colors.tealDeep,
    fontSize: 12,
    fontWeight: '800',
  },
  reorderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 13,
    backgroundColor: colors.orange,
    minWidth: 112,
  },
  reorderText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  orderAgainHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  hintText: {
    color: colors.muted,
    fontSize: 11,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingBottom: 50,
  },
  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: 30,
    backgroundColor: colors.vanilla,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 20,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 9,
  },
  emptyButton: {
    marginTop: 22,
  },
});
