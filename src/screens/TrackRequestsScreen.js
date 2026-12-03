
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../constants/colors';
import BottomTabBar from '../components/BottomTabBar';
import { useShop } from '../context/ShopContext';

const demoRequests = [
  {
    id: 'YUDU-10428',
    orderId: 'ORD-1042',
    restaurant: 'The Food Studio',
    title: 'Missing item from order',
    category: 'Missing item',
    status: 'In Progress',
    date: new Date().toISOString(),
    timeline: [
      {
        title: 'Complaint submitted',
        description: 'Your request has been received.',
        completed: true,
      },
      {
        title: 'Support review',
        description: 'Our team is reviewing your request.',
        completed: true,
      },
      {
        title: 'Resolution',
        description: 'We will notify you when it is resolved.',
        completed: false,
      },
    ],
  },
];

function normalizeStatus(status = '') {
  const value = String(status).toLowerCase();
  if (value.includes('resolved') || value.includes('closed')) return 'Resolved';
  if (value.includes('progress') || value.includes('review')) return 'In Progress';
  if (value.includes('reject')) return 'Rejected';
  return 'Submitted';
}

function statusProgress(status) {
  const normalized = normalizeStatus(status);
  if (normalized === 'Resolved') return 1;
  if (normalized === 'In Progress') return 0.66;
  if (normalized === 'Rejected') return 1;
  return 0.33;
}

function formatDate(value) {
  if (!value) return 'Date unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function TrackRequestsScreen({ navigation, route }) {
  const { requests = [] } = useShop();
  const [selectedId, setSelectedId] = useState(
    route?.params?.requestId || requests[0]?.id || demoRequests[0].id
  );

  const entrance = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Demo data is fallback only; it never gets mixed into real user submissions.
  const list = requests.length ? requests : demoRequests;
  const selected =
    list.find((item) => String(item.id) === String(selectedId)) || list[0];

  const progress = statusProgress(selected?.status);

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();

    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 650,
      useNativeDriver: false,
    }).start();
  }, [selected?.id, progress, entrance, progressAnim]);

  const normalized = normalizeStatus(selected?.status);
  const timeline =
    Array.isArray(selected?.timeline) && selected.timeline.length
      ? selected.timeline
      : [
          { title: 'Request submitted', description: 'We received your request.', completed: true },
          { title: 'Support review', description: 'Our team is checking the details.', completed: normalized !== 'Submitted' },
          { title: 'Resolution', description: 'We will share an update here.', completed: normalized === 'Resolved' },
        ];

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.cream} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color={colors.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Track requests</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={gradients.warm} style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="time-outline" size={25} color={colors.white} />
          </View>
          <Text style={styles.heroTitle}>Your support journey</Text>
          <Text style={styles.heroText}>
            Follow your submitted complaints and their latest status.
          </Text>
        </LinearGradient>

        {list.length > 1 ? (
          <>
            <Text style={styles.sectionLabel}>YOUR REQUESTS</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {list.map((item) => {
                const active = String(item.id) === String(selected?.id);
                return (
                  <TouchableOpacity
                    key={String(item.id)}
                    onPress={() => setSelectedId(item.id)}
                    activeOpacity={0.8}
                    style={[styles.requestChip, active && styles.requestChipActive]}
                  >
                    <Text
                      style={[
                        styles.requestChipTitle,
                        active && styles.requestChipTitleActive,
                      ]}
                    >
                      {item.title || item.category || 'Support request'}
                    </Text>
                    <Text style={styles.requestChipId}>{item.id}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        ) : null}

        <Animated.View
          style={[
            styles.detailCard,
            {
              opacity: entrance,
              transform: [
                {
                  translateY: entrance.interpolate({
                    inputRange: [0, 1],
                    outputRange: [12, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.cardTop}>
            <View style={styles.ticketIcon}>
              <Ionicons
                name="document-text-outline"
                size={22}
                color={colors.orange}
              />
            </View>
            <View style={styles.ticketInfo}>
              <Text style={styles.ticketTitle}>
                {selected?.title || selected?.category || 'Support request'}
              </Text>
              <Text style={styles.ticketId}>Ref: {selected?.id}</Text>
            </View>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>CURRENT STATUS</Text>
            <View
              style={[
                styles.statusPill,
                normalized === 'Resolved' && styles.statusResolved,
              ]}
            >
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>{normalized}</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>

          <View style={styles.metaRow}>
            <View>
              <Text style={styles.metaLabel}>Order</Text>
              <Text style={styles.metaValue}>
                {selected?.orderId || selected?.order || 'Not specified'}
              </Text>
            </View>
            <View>
              <Text style={styles.metaLabel}>Submitted</Text>
              <Text style={styles.metaValue}>{formatDate(selected?.date || selected?.createdAt)}</Text>
            </View>
          </View>

          {selected?.restaurant ? (
            <View style={styles.restaurantRow}>
              <Ionicons name="restaurant-outline" size={16} color={colors.muted} />
              <Text style={styles.restaurantText}>{selected.restaurant}</Text>
            </View>
          ) : null}
        </Animated.View>

        <Text style={styles.sectionLabel}>REQUEST TIMELINE</Text>
        <View style={styles.timelineCard}>
          {timeline.map((item, index) => {
            const done = Boolean(item.completed);
            const last = index === timeline.length - 1;

            return (
              <View key={`${item.title}-${index}`} style={styles.timelineItem}>
                <View style={styles.timelineRail}>
                  <View style={[styles.timelineDot, done && styles.timelineDotDone]}>
                    {done ? (
                      <Ionicons name="checkmark" size={12} color={colors.white} />
                    ) : null}
                  </View>
                  {!last ? (
                    <View style={[styles.timelineLine, done && styles.timelineLineDone]} />
                  ) : null}
                </View>
                <View style={styles.timelineContent}>
                  <Text style={[styles.timelineTitle, done && styles.timelineTitleDone]}>
                    {item.title}
                  </Text>
                  <Text style={styles.timelineDescription}>
                    {item.description || item.message || 'Status update'}
                  </Text>
                  {item.date ? (
                    <Text style={styles.timelineDate}>{formatDate(item.date)}</Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>

        <TouchableOpacity
          style={styles.newRequestButton}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('RaiseComplaint')}
        >
          <Ionicons name="add-circle-outline" size={19} color={colors.orange} />
          <Text style={styles.newRequestText}>Raise another complaint</Text>
          <Ionicons name="chevron-forward" size={17} color={colors.orange} />
        </TouchableOpacity>
      </ScrollView>

      <BottomTabBar navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  back: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '800',
    color: colors.ink,
  },
  headerRight: { width: 42 },
  content: { paddingHorizontal: 16, paddingBottom: 28 },
  hero: { borderRadius: 23, padding: 21, marginBottom: 20 },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroTitle: { color: colors.white, fontSize: 21, fontWeight: '900' },
  heroText: { color: colors.white, opacity: 0.92, lineHeight: 20, marginTop: 5 },
  sectionLabel: {
    color: colors.muted,
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 1,
    marginTop: 8,
    marginBottom: 12,
  },
  requestChip: {
    padding: 13,
    marginRight: 9,
    marginBottom: 16,
    borderRadius: 15,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 210,
  },
  requestChipActive: {
    borderColor: colors.orange,
    backgroundColor: colors.vanilla,
  },
  requestChipTitle: { color: colors.ink, fontWeight: '700', fontSize: 12 },
  requestChipTitleActive: { color: colors.orangeDeep },
  requestChipId: { color: colors.muted, fontSize: 10, marginTop: 5 },
  detailCard: {
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  ticketIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  ticketInfo: { flex: 1 },
  ticketTitle: { color: colors.ink, fontSize: 15, fontWeight: '900' },
  ticketId: { color: colors.muted, fontSize: 11, marginTop: 4 },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
  },
  statusLabel: { color: colors.muted, fontSize: 10, fontWeight: '900' },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: colors.vanilla,
  },
  statusResolved: { backgroundColor: colors.soft },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.orange,
  },
  statusText: { color: colors.orangeDeep, fontSize: 11, fontWeight: '800' },
  progressTrack: {
    height: 7,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: colors.soft,
    marginTop: 15,
  },
  progressFill: { height: 7, backgroundColor: colors.orange },
  metaRow: { flexDirection: 'row', gap: 36, marginTop: 18 },
  metaLabel: { color: colors.muted, fontSize: 11 },
  metaValue: { color: colors.ink, fontSize: 13, fontWeight: '800', marginTop: 4 },
  restaurantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 13,
    marginTop: 14,
  },
  restaurantText: { color: colors.muted, fontSize: 12 },
  timelineCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  timelineItem: { flexDirection: 'row', minHeight: 82 },
  timelineRail: { alignItems: 'center', width: 25, marginRight: 12 },
  timelineDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotDone: { backgroundColor: colors.teal, borderColor: colors.teal },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    marginVertical: 4,
  },
  timelineLineDone: { backgroundColor: colors.teal },
  timelineContent: { flex: 1, paddingBottom: 18 },
  timelineTitle: { color: colors.muted, fontSize: 13, fontWeight: '800' },
  timelineTitleDone: { color: colors.ink },
  timelineDescription: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  timelineDate: { color: colors.muted, fontSize: 10, marginTop: 5 },
  newRequestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 18,
  },
  newRequestText: { flex: 1, color: colors.orangeDeep, fontWeight: '800' },
});
