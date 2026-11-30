
import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import Reanimated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  withDelay,
} from 'react-native-reanimated';

import { colors } from '../constants/colors';

const tabs = [
  {
    name: 'Home',
    route: 'Home',
    icon: 'home-outline',
    activeIcon: 'home',
  },
  {
    name: 'Restaurants',
    route: 'Restaurants',
    icon: 'restaurant-outline',
    activeIcon: 'restaurant',
  },
  {
  name: 'Favorites',
  route: 'Favorites',
  icon: 'heart-outline',
  activeIcon: 'heart',
},
  {
    name: 'Cart',
    route: 'Cart',
    icon: 'bag-handle-outline',
    activeIcon: 'bag-handle',
  },
  {
    name: 'Offers',
    route: 'Offers',
    icon: 'pricetag-outline',
    activeIcon: 'pricetag',
  },
];

function AnimatedTabItem({
  tab,
  selected,
  navigation,
  cartCount,
}) {
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const glow = useSharedValue(0);
  const sparkle = useSharedValue(0);
  const labelY = useSharedValue(3);

  useEffect(() => {
    if (selected) {
      // Pop animation
      scale.value = withSequence(
        withSpring(1.24, {
          damping: 7,
          stiffness: 220,
        }),
        withSpring(1, {
          damping: 10,
          stiffness: 170,
        })
      );

      // Tiny playful rotation
      rotation.value = withSequence(
        withTiming(-9, { duration: 90 }),
        withTiming(8, { duration: 100 }),
        withSpring(0)
      );

      // Selected icon glow
      glow.value = withSequence(
        withTiming(1, { duration: 180 }),
        withDelay(450, withTiming(0, { duration: 450 }))
      );

      // Brief sparkle
      sparkle.value = withSequence(
        withTiming(1, { duration: 180 }),
        withDelay(350, withTiming(0, { duration: 300 }))
      );

      labelY.value = withSpring(0);
    } else {
      scale.value = withSpring(1);
      rotation.value = withSpring(0);
      glow.value = withTiming(0);
      sparkle.value = withTiming(0);
      labelY.value = withSpring(3);
    }
  }, [selected]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.7,
    transform: [{ scale: 0.8 + glow.value * 0.35 }],
  }));

  const sparkleStyle = useAnimatedStyle(() => ({
    opacity: sparkle.value,
    transform: [
      { scale: sparkle.value },
      { translateY: -sparkle.value * 4 },
    ],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: selected ? 1 : 0.75,
    transform: [{ translateY: labelY.value }],
  }));

  return (
    <TouchableOpacity
      style={styles.tab}
      activeOpacity={0.8}
      onPress={() => navigation.navigate(tab.route)}
    >
      <View style={styles.iconWrap}>
        {/* Soft active halo */}
        <Reanimated.View
          pointerEvents="none"
          style={[styles.iconGlow, glowStyle]}
        />

        {/* Main icon */}
        <Reanimated.View style={iconStyle}>
          <Ionicons
            name={selected ? tab.activeIcon : tab.icon}
            size={23}
            color={selected ? colors.teal : '#999999'}
          />
        </Reanimated.View>

        {/* Small sparkle when selected */}
        <Reanimated.View
          pointerEvents="none"
          style={[styles.sparkle, sparkleStyle]}
        >
          <Ionicons
            name="sparkles"
            size={12}
            color={colors.orange}
          />
        </Reanimated.View>

        {/* Cart quantity */}
        {tab.name === 'Cart' && cartCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {cartCount > 9 ? '9+' : cartCount}
            </Text>
          </View>
        )}
      </View>

      <Reanimated.Text
        style={[
          styles.label,
          selected && styles.activeLabel,
          labelStyle,
        ]}
      >
        {tab.name}
      </Reanimated.Text>
    </TouchableOpacity>
  );
}

export default function BottomTabBar({
  navigation,
  active,
  cartCount = 0,
}) {
  return (
    <View style={styles.container}>
      {tabs.map((tab) => (
        <AnimatedTabItem
          key={tab.name}
          tab={tab}
          selected={active === tab.name}
          navigation={navigation}
          cartCount={cartCount}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 76,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: 5,
    elevation: 12,
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },

  iconWrap: {
    width: 43,
    height: 34,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  iconGlow: {
    position: 'absolute',
    width: 37,
    height: 37,
    borderRadius: 20,
    backgroundColor: '#75E1E5',
  },

  sparkle: {
    position: 'absolute',
    top: -3,
    right: 2,
  },

  label: {
    color: '#999999',
    fontSize: 10,
    fontWeight: '500',
  },

  activeLabel: {
    color: colors.teal,
    fontWeight: '800',
  },

  badge: {
    position: 'absolute',
    right: 1,
    top: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 9,
    backgroundColor: colors.watermelon,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.white,
  },

  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '800',
  },
});
