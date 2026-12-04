import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  Share,
  Platform,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { colors } from '../constants/colors';

const REFERRAL_CODE = 'YUDU50';
const REFERRAL_LINK = `https://yudufood.app/refer/${REFERRAL_CODE}`;

const referrals = [
  {
    initials: 'PK',
    name: 'Pooja K.',
    status: 'Completed',
    ref: 'YUDU50-A2',
    date: 'Oct 22, 2024',
    amount: '₹150',
    state: 'Credited',
  },
  {
    initials: 'RS',
    name: 'Rohan S.',
    status: 'Ordered',
    ref: 'YUDU50-B8',
    date: 'Oct 20, 2024',
    amount: '₹150',
    state: 'Credited',
  },
  {
    initials: 'SM',
    name: 'Sneha M.',
    status: 'Pending order',
    ref: 'YUDU50-C1',
    date: 'Oct 18, 2024',
    amount: '₹150',
    state: 'Pending',
  },
];

export default function ReferAndEarnScreen({ navigation }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await Clipboard.setStringAsync(REFERRAL_CODE);
      setCopied(true);
      Alert.alert('Copied', 'Referral code copied successfully.');
    } catch {
      Alert.alert('Referral Code', REFERRAL_CODE);
    }
  };

  const shareReferral = async () => {
    try {
      await Share.share({
        message: `Join me on YUDU Food! Use my referral code ${REFERRAL_CODE}. ${REFERRAL_LINK}`,
      });
    } catch {
      Alert.alert('Unable to share', 'Please try again.');
    }
  };

  const shareWhatsApp = async () => {
    try {
      await Share.share({
        message: `Let's order on YUDU Food! Use my referral code ${REFERRAL_CODE}: ${REFERRAL_LINK}`,
      });
    } catch {
      Alert.alert('Unable to share', 'Please try again.');
    }
  };

  return (
    <View style={s.root}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.cream}
      />

      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={s.topBar}>
          <Pressable
            onPress={() => navigation?.goBack?.()}
            style={s.back}
          >
            <Ionicons
              name="arrow-back"
              size={21}
              color={colors.ink}
            />
          </Pressable>

          <View style={s.wallet}>
            <Ionicons
              name="wallet-outline"
              size={14}
              color={colors.orangeDeep}
            />
            <Text style={s.walletText}>Wallet ₹1,200</Text>
          </View>
        </View>

        <Text style={s.heading}>
          Refer & Earn{' '}
          <Ionicons
            name="sparkles"
            size={16}
            color={colors.orange}
          />
        </Text>

        <Text style={s.subtitle}>
          Invite your friends and earn rewards on every order
        </Text>

        {/* Referral Hero */}
        <View style={s.hero}>
          <View style={s.giftCircle}>
            <Ionicons
              name="gift-outline"
              size={35}
              color={colors.orange}
            />
          </View>

          <Text style={s.pill}>
            Double Benefit Deal
          </Text>

          <Text style={s.heroTitle}>
            Invite Friends, Earn ₹150 Each
          </Text>

          <Text style={s.heroText}>
            Give your friend{' '}
            <Text style={s.bold}>₹100 off</Text>{' '}
            their first order of ₹299+.
            Once delivered, you receive{' '}
            <Text style={s.orangeText}>
              ₹150 YUDU Cash
            </Text>{' '}
            in your wallet.
          </Text>

          {/* Referral Code */}
          <View style={s.codeBox}>
            <View>
              <Text style={s.codeLabel}>
                YOUR UNIQUE CODE
              </Text>

              <Text style={s.code}>
                {REFERRAL_CODE}
              </Text>
            </View>

            <Pressable
              onPress={copyCode}
              style={s.copy}
            >
              <Ionicons
                name="copy-outline"
                size={15}
                color={colors.orangeDeep}
              />

              <Text style={s.copyText}>
                {copied ? 'Copied' : 'Copy Code'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Share Buttons */}
        <View style={s.shareRow}>
          <Pressable
            onPress={shareReferral}
            style={s.share}
          >
            <Ionicons
              name="share-social-outline"
              size={17}
              color={colors.white}
            />

            <Text style={s.shareText}>
              Share Link
            </Text>
          </Pressable>

          <Pressable
            onPress={shareWhatsApp}
            style={s.whatsapp}
          >
            <Ionicons
              name="logo-whatsapp"
              size={17}
              color={colors.tealDeep}
            />

            <Text style={s.whatsappText}>
              WhatsApp
            </Text>
          </Pressable>
        </View>

        {/* Milestone */}
        <View style={s.milestone}>
          <View style={s.trophy}>
            <Ionicons
              name="trophy-outline"
              size={18}
              color={colors.orangeDeep}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={s.milestoneTitle}>
              Referrer Milestone: Level 2
            </Text>

            <Text style={s.milestoneSub}>
              Refer 2 more friends to unlock ₹500 bonus
            </Text>

            <View style={s.track}>
              <View style={s.fill} />
            </View>
          </View>

          <Text style={s.count}>8/10</Text>
        </View>

        {/* Referral Stats */}
        <View style={s.sectionRow}>
          <Text style={s.section}>
            Referral Performance
          </Text>

          <Text style={s.lifetime}>
            Lifetime
          </Text>
        </View>

        <View style={s.stats}>
          <Stat
            icon="people-outline"
            label="Total Invites"
            value="12"
            note="Friends invited"
          />

          <Stat
            icon="checkmark-circle-outline"
            label="Successful"
            value="8"
            note="Delivered orders"
          />

          <Stat
            icon="hourglass-outline"
            label="Pending"
            value="4"
            note="Awaiting first bite"
          />

          <Stat
            icon="wallet-outline"
            label="Rewards"
            value="₹1,200"
            note="Cash collected"
            highlight
          />
        </View>

        {/* Recent Referrals */}
        <View style={s.sectionRow}>
          <Text style={s.section}>
            Referral list
          </Text>

          <Pressable
            onPress={() =>
              Alert.alert(
                'Referral History',
                'Connect this action to your referral history API.'
              )
            }
          >
            {/* <Text style={s.viewAll}>
              View All
            </Text> */}
          </Pressable>
        </View>

        {referrals.map((item) => (
          <View
            key={item.ref}
            style={s.refRow}
          >
            <View style={s.avatar}>
              <Text style={s.avatarText}>
                {item.initials}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <View style={s.nameRow}>
                <Text style={s.name}>
                  {item.name}
                </Text>

                <Text style={s.status}>
                  {item.status}
                </Text>
              </View>

              <Text style={s.meta}>
                Ref: {item.ref} • {item.date}
              </Text>
            </View>

            <View style={s.reward}>
              <Text
                style={[
                  s.amount,
                  item.state === 'Pending' && {
                    color: colors.ink,
                  },
                ]}
              >
                {item.amount}
              </Text>

              <Text style={s.rewardState}>
                {item.state}
              </Text>
            </View>
          </View>
        ))}

                {/* How Referral Works */}
        <View style={s.how}>
          <Text style={s.section}>
            How YUDU Refer & Earn Works
          </Text>

          <View style={s.steps}>
            <Step
              n="1"
              text="Send Invite Code"
            />

            <Step
              n="2"
              text="Friend Orders"
            />

            <Step
              n="3"
              text="Both Get Cash"
            />
          </View>

          <Text
            onPress={() =>
              Alert.alert(
                'Referral Terms',
                'Rewards are credited after qualifying orders are delivered. Eligibility, limits and offer dates may apply.'
              )
            }
            style={s.terms}
          >
            View Terms & Referral Eligibility Conditions
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

/* Statistics card */
function Stat({
  icon,
  label,
  value,
  note,
  highlight,
}) {
  return (
    <View style={s.stat}>
      <View style={s.statTop}>
        <Text style={s.statLabel}>
          {label}
        </Text>

        <Ionicons
          name={icon}
          size={16}
          color={colors.muted}
        />
      </View>

      <Text
        style={[
          s.statValue,
          highlight && {
            color: colors.orangeDeep,
          },
        ]}
      >
        {value}
      </Text>

      <Text style={s.statNote}>
        {note}
      </Text>
    </View>
  );
}

/* Referral process step */
function Step({ n, text }) {
  return (
    <View style={s.step}>
      <View style={s.stepCircle}>
        <Text style={s.stepN}>
          {n}
        </Text>
      </View>

      <Text style={s.stepText}>
        {text}
      </Text>
    </View>
  );
}

/* Styles */
const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.cream,
  },

  content: {
    paddingHorizontal: 17,
    paddingTop: Platform.OS === 'android' ? 14 : 52,
    paddingBottom: 30,
  },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  back: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.vanilla,
    alignItems: 'center',
    justifyContent: 'center',
  },

  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  walletText: {
    fontSize: 11,
    color: colors.orangeDeep,
    fontWeight: '800',
  },

  heading: {
    fontSize: 23,
    fontWeight: '900',
    color: colors.ink,
  },

  subtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 5,
    marginBottom: 18,
  },

  hero: {
    backgroundColor: colors.vanilla,
    borderRadius: 23,
    padding: 18,
    alignItems: 'center',
    marginBottom: 15,
  },

  giftCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  pill: {
    backgroundColor: colors.cream,
    color: colors.orangeDeep,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    overflow: 'hidden',
  },

  heroTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.ink,
    textAlign: 'center',
    marginTop: 9,
  },

  heroText: {
    fontSize: 11,
    color: colors.muted,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 5,
  },

  bold: {
    fontWeight: '900',
    color: colors.ink,
  },

  orangeText: {
    color: colors.orangeDeep,
    fontWeight: '900',
  },

  codeBox: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 13,
    marginTop: 16,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  codeLabel: {
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 1,
    fontWeight: '800',
  },

  code: {
    fontSize: 20,
    color: colors.orangeDeep,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 3,
  },

  copy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    padding: 8,
    borderRadius: 10,
    backgroundColor: colors.cream,
  },

  copyText: {
    fontSize: 11,
    color: colors.orangeDeep,
    fontWeight: '800',
  },

  shareRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },

  share: {
    flex: 1,
    backgroundColor: colors.orangeDeep,
    borderRadius: 13,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  shareText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '900',
  },

  whatsapp: {
    flex: 1,
    backgroundColor: colors.aqua,
    borderRadius: 13,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  whatsappText: {
    color: colors.tealDeep,
    fontSize: 12,
    fontWeight: '900',
  },

  milestone: {
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 20,
  },

  trophy: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.vanilla,
    alignItems: 'center',
    justifyContent: 'center',
  },

  milestoneTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.ink,
  },

  milestoneSub: {
    fontSize: 10,
    color: colors.muted,
    marginTop: 3,
  },

  track: {
    height: 5,
    borderRadius: 4,
    backgroundColor: colors.border,
    marginTop: 8,
    overflow: 'hidden',
  },

  fill: {
    width: '80%',
    height: 5,
    backgroundColor: colors.orange,
    borderRadius: 4,
  },

  count: {
    fontSize: 11,
    color: colors.orangeDeep,
    fontWeight: '900',
  },

  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 2,
  },

  section: {
    fontSize: 15,
    color: colors.ink,
    fontWeight: '900',
  },

  lifetime: {
    fontSize: 10,
    color: colors.muted,
  },

  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },

  stat: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 13,
    minHeight: 94,
  },

  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  statLabel: {
    fontSize: 10,
    color: colors.muted,
  },

  statValue: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.ink,
    marginTop: 7,
  },

  statNote: {
    fontSize: 10,
    color: colors.muted,
    marginTop: 3,
  },

  viewAll: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.orangeDeep,
  },

  refRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingVertical: 12,
    paddingHorizontal: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.soft,
    gap: 9,
  },

  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.vanilla,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 10,
    color: colors.orangeDeep,
    fontWeight: '900',
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },

  name: {
    fontSize: 11,
    color: colors.ink,
    fontWeight: '900',
  },

  status: {
    fontSize: 9,
    color: colors.tealDeep,
    backgroundColor: colors.cream,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 7,
    overflow: 'hidden',
  },

  meta: {
    fontSize: 9,
    color: colors.muted,
    marginTop: 4,
  },

  reward: {
    alignItems: 'flex-end',
  },

  amount: {
    fontSize: 12,
    fontWeight: '900',
    color: colors.orangeDeep,
  },

  rewardState: {
    fontSize: 9,
    color: colors.muted,
    marginTop: 3,
  },

  how: {
    backgroundColor: colors.vanilla,
    borderRadius: 17,
    padding: 15,
    marginTop: 18,
  },

  steps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 17,
    marginBottom: 16,
  },

  step: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
  },

  stepCircle: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepN: {
    color: colors.orangeDeep,
    fontSize: 11,
    fontWeight: '900',
  },

  stepText: {
    color: colors.muted,
    fontSize: 9,
    textAlign: 'center',
  },

  terms: {
    fontSize: 10,
    color: colors.muted,
    textAlign: 'center',
    textDecorationLine: 'underline',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});