
import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import AppHeader from '../components/AppHeader';
import PrimaryButton from '../components/PrimaryButton';
import { useShop } from '../context/ShopContext';
import { colors } from '../constants/colors';

const stages = ['Confirmed', 'Preparing', 'On the way', 'Delivered'];

const getStageFromStatus = (status = '') => {
  const normalized = status.toLowerCase();

  if (normalized.includes('deliver')) return 3;
  if (normalized.includes('way') || normalized.includes('dispatch')) return 2;
  if (normalized.includes('prepar')) return 1;
  if (normalized.includes('confirm') || normalized.includes('process')) return 0;

  return 2;
};

const formatOrderItems = (items = []) => {
  if (!Array.isArray(items)) return 'Items unavailable';

  return items
    .map((item) => {
      if (typeof item === 'string') return item;

      if (item && typeof item === 'object') {
        const quantity = Number(item.quantity) || 1;
        return `${quantity} × ${item.name || item.title || 'Item'}`;
      }

      return null;
    })
    .filter(Boolean)
    .join(', ');
};

export default function OrderTrackingScreen({ navigation }) {
  const { activeOrder, orders } = useShop();

  const order = activeOrder || orders?.[0] || null;

  const [stage, setStage] = useState(
    getStageFromStatus(order?.status)
  );

  const pinPulse = useRef(new Animated.Value(1)).current;
  const livePulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setStage(getStageFromStatus(order?.status));
  }, [order?.id, order?.status]);

  useEffect(() => {
    const pinAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pinPulse, {
          toValue: 1.1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pinPulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const liveAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(livePulse, {
          toValue: 0.35,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(livePulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );

    pinAnimation.start();
    liveAnimation.start();

    return () => {
      pinAnimation.stop();
      liveAnimation.stop();
    };
  }, [pinPulse, livePulse]);

  // Demo-only progression. Real tracking should be driven by backend status.
  useEffect(() => {
    if (!order || stage >= 3 || order.status === 'Cancelled') return;

    const timer = setInterval(() => {
      setStage((current) => Math.min(3, current + 1));
    }, 45000);

    return () => clearInterval(timer);
  }, [order?.id, order?.status, stage]);

  const isDelivered = stage === 3;
  const itemsText = formatOrderItems(order?.items);

  return (
    <View style={styles.screen}>
      <AppHeader
        title="Track Order"
        subtitle={`#${order?.id || 'YD-20481'} · ${
          order?.restaurant || 'YUDU Food'
        }`}
        navigation={navigation}
        rightIcon="help-circle-outline"
        onRightPress={() => navigation.navigate('Notifications')}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Map / tracking illustration */}
        <View style={styles.map}>
          <View style={styles.gridLine} />
          <View style={styles.route} />

          <Animated.View
            style={[
              styles.pin,
              {
                transform: [{ scale: pinPulse }],
              },
            ]}
          >
            <Ionicons
              name="bicycle"
              size={23}
              color={colors.white}
            />
          </Animated.View>

          <View style={styles.restaurantPin}>
            <Ionicons
              name="restaurant"
              size={17}
              color={colors.white}
            />
          </View>

          <View style={styles.live}>
            <Animated.View
              style={[
                styles.dot,
                { opacity: livePulse },
              ]}
            />
            <Text style={styles.liveText}>LIVE TRACKING</Text>
          </View>

          <Text style={styles.distance}>⌖ 2.4 km away</Text>
        </View>

        {/* ETA */}
        <View style={styles.eta}>
          <View>
            <Text style={styles.muted}>Estimated arrival</Text>
            <Text style={styles.minutes}>
              {isDelivered ? 'Delivered' : '12 min'}
            </Text>
          </View>

          <Text style={styles.onway}>
            ● {stages[stage]}
          </Text>
        </View>

        {/* Timeline */}
        <View style={styles.timeline}>
          {stages.map((item, index) => {
            const completed = index <= stage;

            return (
              <View key={item} style={styles.stage}>
                <View
                  style={[
                    styles.stageDot,
                    completed && styles.stageDone,
                  ]}
                >
                  <Ionicons
                    name={
                      index < stage
                        ? 'checkmark'
                        : index === stage
                        ? 'ellipse'
                        : 'ellipse-outline'
                    }
                    size={13}
                    color={completed ? colors.white : colors.muted}
                  />
                </View>

                <Text
                  style={[
                    styles.stageText,
                    completed && styles.stageTextDone,
                  ]}
                >
                  {item}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Delivery partner */}
        <View style={styles.rider}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>RK</Text>
          </View>

          <View style={styles.riderDetails}>
            <Text style={styles.riderName}>Ravi Kumar</Text>
            <Text style={styles.muted}>
              ★ 4.8 · 1,240 deliveries · DP-1021
            </Text>
          </View>

          <TouchableOpacity
            style={styles.action}
            activeOpacity={0.75}
            accessibilityLabel="Chat with delivery partner"
          >
            <Ionicons
              name="chatbubble-ellipses"
              color={colors.teal}
              size={19}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.action}
            activeOpacity={0.75}
            accessibilityLabel="Call delivery partner"
          >
            <Ionicons
              name="call"
              color={colors.teal}
              size={19}
            />
          </TouchableOpacity>
        </View>

        {/* Order details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {order?.restaurant || 'YUDU Food'}
          </Text>

          <Text style={styles.muted}>
            {itemsText || 'Items unavailable'}
          </Text>

          <View style={styles.orderFooter}>
            <Text style={styles.orderId}>
              Order {order?.id || 'YD-20481'}
            </Text>

            <Text style={styles.orderTotal}>
              ₹{Number(order?.total || 0).toLocaleString('en-IN')}
            </Text>
          </View>
        </View>

        <PrimaryButton
          title="View my orders"
          onPress={() => navigation.navigate('MyOrders')}
          style={styles.ordersButton}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
    paddingTop: 42,
  },

  content: {
    padding: 16,
    paddingBottom: 30,
  },

  map: {
    height: 260,
    backgroundColor: colors.soft,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 14,
  },

  gridLine: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 14,
    borderColor: colors.white,
    opacity: 0.45,
  },

  route: {
    position: 'absolute',
    left: '25%',
    top: '25%',
    width: '50%',
    height: '45%',
    borderLeftWidth: 4,
    borderTopWidth: 4,
    borderColor: colors.orange,
    borderStyle: 'dotted',
    borderTopLeftRadius: 20,
  },

  pin: {
    position: 'absolute',
    left: '53%',
    top: '43%',
    width: 45,
    height: 45,
    borderRadius: 24,
    backgroundColor: colors.orangeDeep,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },

  restaurantPin: {
    position: 'absolute',
    left: '18%',
    top: '68%',
    width: 30,
    height: 30,
    borderRadius: 16,
    backgroundColor: colors.teal,
    alignItems: 'center',
    justifyContent: 'center',
  },

  live: {
    position: 'absolute',
    top: 15,
    left: 15,
    backgroundColor: colors.aqua,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: colors.teal,
  },

  liveText: {
    fontSize: 10,
    color: colors.tealDeep,
    fontWeight: '900',
  },

  distance: {
    position: 'absolute',
    right: 12,
    bottom: 15,
    backgroundColor: colors.white,
    padding: 8,
    borderRadius: 12,
    fontSize: 10,
    color: colors.teal,
    fontWeight: '800',
  },

  eta: {
    backgroundColor: colors.white,
    padding: 17,
    borderRadius: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  muted: {
    fontSize: 10,
    color: colors.muted,
    marginTop: 4,
  },

  minutes: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.ink,
    marginTop: 3,
  },

  onway: {
    fontSize: 10,
    color: colors.orangeDeep,
    backgroundColor: colors.vanilla,
    padding: 7,
    borderRadius: 10,
    fontWeight: '900',
  },

  timeline: {
    backgroundColor: colors.white,
    borderRadius: 17,
    marginTop: 12,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  stage: {
    alignItems: 'center',
    flex: 1,
  },

  stageDot: {
    width: 25,
    height: 25,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stageDone: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
  },

  stageText: {
    fontSize: 8,
    color: colors.muted,
    marginTop: 7,
    textAlign: 'center',
  },

  stageTextDone: {
    color: colors.ink,
    fontWeight: '900',
  },

  rider: {
    backgroundColor: colors.white,
    borderRadius: 17,
    padding: 13,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  riderDetails: {
    flex: 1,
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: colors.vanilla,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: colors.orangeDeep,
    fontWeight: '900',
  },

  riderName: {
    fontSize: 12,
    fontWeight: '900',
    color: colors.ink,
  },

  action: {
    width: 34,
    height: 34,
    borderRadius: 18,
    backgroundColor: colors.aqua,
    alignItems: 'center',
    justifyContent: 'center',
  },

  card: {
    backgroundColor: colors.white,
    padding: 15,
    borderRadius: 16,
    marginTop: 12,
  },

  cardTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: colors.ink,
  },

  orderFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  orderId: {
    fontSize: 10,
    color: colors.muted,
    fontWeight: '700',
  },

  orderTotal: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.orangeDeep,
  },

  ordersButton: {
    marginTop: 16,
  },
});
