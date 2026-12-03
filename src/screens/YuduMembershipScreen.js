
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../constants/colors';
import BottomTabBar from '../components/BottomTabBar';
import { useShop } from '../context/ShopContext';

const PLANS = [
  {
    id: 'monthly',
    label: 'Monthly',
    price: 149,
    period: '/ month',
    note: 'Flexible monthly membership',
  },
  {
    id: 'annual',
    label: 'Annual',
    price: 999,
    period: '/ year',
    note: 'Best value for regular foodies',
    badge: 'SAVE MORE',
  },
];

const BENEFITS = [
  {
    icon: 'bicycle-outline',
    title: 'Free delivery',
    description: 'Enjoy free delivery on eligible orders.',
  },
  {
    icon: 'pricetag-outline',
    title: 'Member-only offers',
    description: 'Access exclusive deals and discounts.',
  },
  {
    icon: 'flash-outline',
    title: 'Priority support',
    description: 'Get help with membership-related requests.',
  },
  {
    icon: 'gift-outline',
    title: 'Special rewards',
    description: 'Enjoy selected perks for YUDU members.',
  },
];

export default function YuduMembershipScreen({ navigation }) {
  const shop = useShop();

  const [selectedPlan, setSelectedPlan] = useState('annual');
  const [activating, setActivating] = useState(false);

  const introOpacity = useRef(new Animated.Value(0)).current;
  const introY = useRef(new Animated.Value(15)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const {
    isGoldMember,
    goldPlan,
    activateGoldMembership,
    membershipPayments,
  } = useShop();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(introOpacity, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.spring(introY, {
        toValue: 0,
        useNativeDriver: true,
        speed: 15,
        bounciness: 3,
      }),
    ]).start();
  }, [introOpacity, introY]);

  const selected = PLANS.find((plan) => plan.id === selectedPlan) || PLANS[1];
  const paymentHistory = membershipPayments.length ? (
    <View style={styles.paymentSection}>
      <Text style={styles.paymentHeading}>Membership records</Text>
      {membershipPayments.map((payment) => (
        <View key={payment.id} style={styles.paymentCard}>
          <View style={styles.paymentIcon}><Ionicons name="receipt-outline" size={22} color={colors.orangeDeep} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.paymentTitle}>{payment.title}</Text>
            <Text style={styles.paymentSubtitle}>{payment.plan === 'annual' ? 'Annual Plan' : 'Monthly Plan'}</Text>
            <Text style={styles.paymentSubtitle}>{new Date(payment.date || payment.createdAt).toLocaleString()}</Text>
            <Text style={styles.paymentTransaction}>ID: {payment.transactionId}</Text>
          </View>
          <View style={styles.paymentAmount}>
            <Text style={styles.paymentPrice}>₹{payment.amount}</Text>
            <Text style={styles.paymentSuccess}>{payment.status || 'Recorded'}</Text>
          </View>
        </View>
      ))}
    </View>
  ) : null;

  const activateMembership = () => {
    if (isGoldMember || activating) return;

    if (typeof shop.activateGoldMembership !== 'function') {
      Alert.alert(
        'Membership integration needed',
        'activateGoldMembership(plan) was not found in ShopContext.'
      );
      return;
    }

    setActivating(true);

    try {
      shop.activateGoldMembership(selectedPlan);

      Animated.sequence([
        Animated.spring(buttonScale, {
          toValue: 0.96,
          useNativeDriver: true,
        }),
        Animated.spring(buttonScale, {
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();

      Alert.alert(
        'Welcome to YUDU Gold!',
        `${selected.label} membership activated in demo mode. No payment was processed.`,
        [{ text: 'Great', onPress: () => navigation.goBack() }],
        { cancelable: false }
      );
    } catch (error) {
      Alert.alert(
        'Could not activate',
        'Please try again or check your ShopContext membership method.'
      );
    } finally {
      setActivating(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor={colors.orangeDeep} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={gradients.warm}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.headerRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="chevron-back" size={22} color={colors.white} />
            </TouchableOpacity>
            <Text style={styles.headerLabel}>YUDU MEMBERSHIP</Text>
            <View style={styles.headerSpacer} />
          </View>

          <Animated.View
            style={{
              opacity: introOpacity,
              transform: [{ translateY: introY }],
            }}
          >
            <View style={styles.goldIcon}>
              <Ionicons name="star" size={30} color={colors.orangeDeep} />
            </View>
            <Text style={styles.heroTitle}>Eat better. Save more.</Text>
            <Text style={styles.heroDescription}>
              Make every order more rewarding with YUDU Gold.
            </Text>

            {isGoldMember ? (
              <View style={styles.activeBadge}>
                <Ionicons
                  name="checkmark-circle"
                  size={17}
                  color={colors.white}
                />
                <Text style={styles.activeBadgeText}>MEMBERSHIP ACTIVE</Text>
              </View>
            ) : (
              <View style={styles.heroTag}>
                <Text style={styles.heroTagText}>YOUR FOODIE UPGRADE</Text>
              </View>
            )}
          </Animated.View>
        </LinearGradient>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Membership benefits</Text>
          <Text style={styles.sectionSubtitle}>A little extra with every order</Text>
        </View>

        <View style={styles.benefitsCard}>
          {BENEFITS.map((benefit, index) => (
            <View key={benefit.title}>
              <View style={styles.benefitRow}>
                <View style={styles.benefitIcon}>
                  <Ionicons
                    name={benefit.icon}
                    size={21}
                    color={colors.orange}
                  />
                </View>
                <View style={styles.benefitContent}>
                  <Text style={styles.benefitTitle}>{benefit.title}</Text>
                  <Text style={styles.benefitDescription}>
                    {benefit.description}
                  </Text>
                </View>
                <Ionicons
                  name="checkmark-circle"
                  size={19}
                  color={colors.teal}
                />
              </View>
              {index < BENEFITS.length - 1 ? (
                <View style={styles.divider} />
              ) : null}
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Choose your plan</Text>
          <Text style={styles.sectionSubtitle}>Select the duration that suits you</Text>
        </View>

        {PLANS.map((plan) => {
          const active = selectedPlan === plan.id;
          return (
            <TouchableOpacity
              key={plan.id}
              activeOpacity={0.82}
              disabled={isGoldMember}
              onPress={() => setSelectedPlan(plan.id)}
              style={[
                styles.planCard,
                active && styles.planCardActive,
                isGoldMember && styles.planDisabled,
              ]}
            >
              <View style={[styles.radio, active && styles.radioActive]}>
                {active ? <View style={styles.radioInner} /> : null}
              </View>

              <View style={styles.planContent}>
                <View style={styles.planTitleRow}>
                  <Text style={styles.planTitle}>{plan.label}</Text>
                  {plan.badge ? (
                    <View style={styles.planBadge}>
                      <Text style={styles.planBadgeText}>{plan.badge}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.planNote}>{plan.note}</Text>
              </View>

              <View style={styles.priceBlock}>
                <Text style={styles.planPrice}>₹{plan.price}</Text>
                <Text style={styles.planPeriod}>{plan.period}</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {isGoldMember ? (
          <View style={styles.currentPlanCard}>
            <Ionicons name="ribbon" size={22} color={colors.orange} />
            <View style={styles.currentPlanContent}>
              <Text style={styles.currentPlanTitle}>You’re a YUDU Gold member</Text>
              <Text style={styles.currentPlanText}>
                Current plan: {goldPlan === 'annual' ? 'Annual' : 'Monthly'}
              </Text>
            </View>
          </View>
        ) : (
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={activateMembership}
              disabled={activating}
            >
              <LinearGradient
                colors={gradients.warm}
                style={[styles.joinButton, activating && styles.buttonDisabled]}
              >
                <Text style={styles.joinButtonText}>
                  {activating
                    ? 'Activating…'
                    : `Activate demo · ₹${selected.price}`}
                </Text>
                <Ionicons
                  name="arrow-forward"
                  size={18}
                  color={colors.white}
                />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}

        {paymentHistory}

        <Text style={styles.terms}>
          Membership benefits and eligibility may vary by order, location and
          promotional terms.
        </Text>
      </ScrollView>

      <BottomTabBar navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { paddingBottom: 28 },
  hero: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLabel: {
    flex: 1,
    textAlign: 'center',
    color: colors.white,
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 1.2,
  },
  headerSpacer: { width: 40 },
  goldIcon: {
    width: 66,
    height: 66,
    borderRadius: 22,
    backgroundColor: colors.mango,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  heroTitle: { color: colors.white, fontSize: 28, fontWeight: '900' },
  heroDescription: {
    color: colors.white,
    opacity: 0.92,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    maxWidth: 290,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    marginTop: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.teal,
  },
  activeBadgeText: { color: colors.white, fontSize: 10, fontWeight: '900' },
  heroTag: {
    alignSelf: 'flex-start',
    marginTop: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  heroTagText: { color: colors.white, fontSize: 10, fontWeight: '900' },
  sectionHeader: { paddingHorizontal: 20, marginTop: 24, marginBottom: 12 },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: '900' },
  sectionSubtitle: { color: colors.muted, fontSize: 12, marginTop: 4 },
  benefitsCard: {
    backgroundColor: colors.white,
    borderRadius: 21,
    marginHorizontal: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  benefitRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15 },
  benefitIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  benefitContent: { flex: 1, paddingRight: 8 },
  benefitTitle: { color: colors.ink, fontWeight: '800', fontSize: 13 },
  benefitDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  divider: { height: 1, backgroundColor: colors.border },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 11,
  },
  planCardActive: {
    borderColor: colors.orange,
    backgroundColor: colors.vanilla,
  },
  planDisabled: { opacity: 0.7 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioActive: { borderColor: colors.orange },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.orange,
  },
  planContent: { flex: 1 },
  planTitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  planTitle: { color: colors.ink, fontWeight: '900', fontSize: 15 },
  planBadge: {
    marginLeft: 8,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.mango,
  },
  planBadgeText: { color: colors.ink, fontSize: 9, fontWeight: '900' },
  planNote: { color: colors.muted, fontSize: 11, marginTop: 5 },
  priceBlock: { alignItems: 'flex-end', marginLeft: 8 },
  planPrice: { color: colors.orangeDeep, fontSize: 20, fontWeight: '900' },
  planPeriod: { color: colors.muted, fontSize: 10, marginTop: 2 },
  joinButton: {
    marginHorizontal: 16,
    marginTop: 15,
    borderRadius: 17,
    paddingVertical: 17,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonDisabled: { opacity: 0.65 },
  joinButtonText: { color: colors.white, fontSize: 15, fontWeight: '900' },
  currentPlanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 14,
    gap: 12,
  },
  currentPlanContent: { flex: 1 },
  currentPlanTitle: { color: colors.ink, fontWeight: '900', fontSize: 13 },
  currentPlanText: { color: colors.muted, fontSize: 12, marginTop: 4 },
  terms: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
    marginHorizontal: 24,
    marginTop: 18,
    textAlign: 'center',
  },
  paymentSection: {
    marginTop: 22,
  },
  paymentHeading: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.ink,
    marginBottom: 12,
  },
  paymentCard: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  paymentIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  paymentTitle: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  paymentSubtitle: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  paymentTransaction: {
    color: colors.orangeDeep,
    fontSize: 9,
    marginTop: 5,
  },
  paymentAmount: {
    alignItems: 'flex-end',
  },
  paymentPrice: {
    color: colors.ink,
    fontWeight: '900',
    fontSize: 16,
  },
  paymentSuccess: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 4,
  },
});
