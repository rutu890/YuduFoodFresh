import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  Share,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useShop, resolveOrderItems } from '../context/ShopContext';
import { colors } from '../constants/colors';
import { getOfferByCode } from '../data/offersData';
import { ROUTES, safeNavigate } from '../utils/notificationNavigation';

/* -------------------------------------------------------------------------- */
/*  Mock-data helpers                                                          */
/* -------------------------------------------------------------------------- */

const TONES = {
  order: { fg: colors.orangeDeep, bg: colors.vanilla },
  success: { fg: colors.teal, bg: '#E5F5F1' },
  failed: { fg: colors.watermelon, bg: '#FFF0F0' },
  offer: { fg: colors.watermelon, bg: '#FFF0F0' },
  gold: { fg: colors.orangeDeep, bg: colors.vanilla },
};

const STEPS = [
  'Order placed',
  'Restaurant confirmed',
  'Preparing your food',
  'Out for delivery',
  'Delivered',
];

const OFFER_DETAILS = {
  WELCOME50: {
    title: '50% OFF your first order',
    rows: [
      ['Discount', '50% off, up to ₹100'],
      ['Minimum order', '₹199'],
      ['Applicable on', 'First eligible order'],
    ],
    terms: [
      'Valid once per new customer.',
      'Applies to food items only, not taxes or delivery fees.',
      'Cannot be combined with other coupons.',
    ],
  },
  FREEDEL: {
    title: 'Free delivery',
    rows: [
      ['Benefit', 'Delivery fee waived'],
      ['Minimum order', '₹299'],
      ['Applicable on', 'All restaurants'],
    ],
    terms: [
      'Delivery fee is removed at checkout when the order total qualifies.',
      'Cannot be combined with other coupons.',
    ],
  },
  YUDU20: {
    title: '20% OFF your order',
    rows: [
      ['Discount', '20% off, up to ₹150'],
      ['Applicable on', 'All restaurants'],
    ],
    terms: [
      'Discount is capped at ₹150 per order.',
      'Valid until the expiry date shown.',
    ],
  },
};

const mockRef = (prefix, id) => {
  let h = 7;
  String(id || 'x')
    .split('')
    .forEach((c) => {
      h = (h * 31 + c.charCodeAt(0)) >>> 0;
    });
  return `${prefix}${String(h).padStart(10, '0').slice(-10)}`;
};

const amountFrom = (item) => {
  if (item.amount != null) return Number(item.amount);
  const m = /₹\s?([\d,]+(?:\.\d+)?)/.exec(item.message || '');
  return m ? Number(m[1].replace(/,/g, '')) : null;
};

const methodFrom = (item) => {
  if (item.paymentMethod) return item.paymentMethod;
  const m = /via\s+([A-Za-z ]+?)(?:[.,]|$)/i.exec(item.message || '');
  return m ? m[1].trim() : 'UPI';
};

const dateLabel = (item) => {
  const iso = item.createdAt || item.date;
  const d = iso ? new Date(iso) : null;
  if (d && !Number.isNaN(d.getTime())) {
    return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  }
  return item.time || item.group || 'Recently';
};

const findOrder = (item, orders) => {
  if (!Array.isArray(orders) || !orders.length) return null;
  if (item.orderId) {
    const byId = orders.find((o) => o.id === item.orderId);
    if (byId) return byId;
  }
  const text = `${item.title} ${item.message}`.toLowerCase();
  return orders.find((o) => text.includes(String(o.restaurant).toLowerCase())) || orders[0];
};

const stageFor = (item, order) => {
  const text = `${item.title} ${item.message}`.toLowerCase();
  if (/cancel/.test(text)) return -1;
  if (/delivered/.test(text)) return 4;
  if (/on the way|picked up/.test(text)) return 3;
  if (/prepar/.test(text)) return 2;
  if (/confirm|accepted/.test(text)) return 1;
  if (order?.status === 'Delivered') return 4;
  if (order?.status === 'Cancelled') return -1;
  if (order?.status === 'On Delivery') return 3;
  return 1;
};

const addMonths = (iso, months) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Builds everything the screen renders for one notification. */
function buildSummary(item, kind, { orders, membershipPayments }) {
  const text = `${item.title} ${item.message}`.toLowerCase();

  if (kind === 'order') {
    const order = findOrder(item, orders);
    const stage = stageFor(item, order);
    const lines = order ? resolveOrderItems(order) : [];
    const itemTotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const total = order?.total ?? itemTotal + 68;
    const discount = lines.length ? Math.max(0, itemTotal + 25 + 43 - total) : 0;
    const cancelled = stage === -1;

    return {
      screenTitle: 'Order summary',
      tone: cancelled ? TONES.failed : TONES.order,
      icon: cancelled ? 'close-circle' : stage === 4 ? 'checkmark-circle' : 'receipt',
      heading: item.title,
      sub: item.message,
      status: cancelled ? 'Cancelled' : STEPS[Math.min(stage, 4)],
      amount: total,
      order,
      orderId: order?.id,
      stage,
      timeline: cancelled ? null : STEPS,
      sections: [
        {
          title: 'Order details',
          rows: [
            ['Order ID', order?.id || mockRef('YD-', item.id).slice(0, 8)],
            ['Restaurant', order?.restaurant || 'YUDU Food'],
            ['Placed', order?.date || dateLabel(item)],
            ['Payment', order?.paymentMethod || 'UPI'],
          ],
        },
      ],
      items: lines.length
        ? lines.map((l) => ({ name: l.name, meta: `Qty ${l.quantity}`, price: l.price * l.quantity }))
        : (order?.items || []).map((i) => ({ name: typeof i === 'string' ? i : i.name, meta: '', price: null })),
      bill: [
        ...(lines.length ? [['Item total', `₹${itemTotal}`]] : []),
        ['Delivery fee', '₹25'],
        ['Taxes & charges', '₹43'],
        ...(discount > 0 ? [['Discount', `−₹${discount}`, true]] : []),
        ['Total paid', `₹${total}`, false, true],
      ],
    };
  }

  if (kind === 'refund') {
    const amount = amountFrom(item);
    return {
      screenTitle: 'Refund status',
      tone: TONES.success,
      icon: 'wallet',
      heading: item.title,
      sub: item.message,
      status: 'In progress',
      amount,
      timeline: ['Refund initiated', 'Bank is processing', 'Credited to your account'],
      stage: 1,
      sections: [
        {
          title: 'Refund details',
          rows: [
            ['Refund amount', amount != null ? `₹${amount}` : '—'],
            ['Refund to', 'Original payment method'],
            ['Refund ID', mockRef('RF', item.id)],
            ['Initiated', dateLabel(item)],
            ['Expected by', '3–5 business days'],
          ],
        },
      ],
      notes: ['Banks can take a few extra days to show the credit in your statement.'],
    };
  }

  if (kind === 'membership') {
    const payment =
      membershipPayments.find((p) => p.transactionId === item.transactionId) || membershipPayments[0];
    const plan = payment?.plan || (/annual|year/.test(text) ? 'annual' : 'monthly');
    const amount = payment?.amount ?? item.amount ?? amountFrom(item) ?? (plan === 'annual' ? 999 : 149);
    const startIso = payment?.createdAt || item.createdAt || new Date().toISOString();
    return {
      screenTitle: 'Membership receipt',
      tone: TONES.gold,
      icon: 'ribbon',
      heading: 'YUDU Gold is active',
      sub: item.message,
      status: 'Active',
      amount,
      sections: [
        {
          title: 'Payment receipt',
          rows: [
            ['Plan', plan === 'annual' ? 'Gold · Annual' : 'Gold · Monthly'],
            ['Amount paid', `₹${amount}`],
            ['Payment method', payment?.paymentMethod || item.paymentMethod || 'UPI'],
            ['Status', 'Successful', true],
            ['Transaction ID', payment?.transactionId || item.transactionId || mockRef('YGM-', item.id)],
            ['Started', addMonths(startIso, 0)],
            ['Renews / ends', addMonths(startIso, plan === 'annual' ? 12 : 1)],
          ],
        },
      ],
      perks: ['Free delivery on eligible orders', 'Member-only coupons and offers'],
    };
  }

  if (kind === 'offer') {
    const code = item.couponCode || (/\b([A-Z]{4,}\d*)\b/.exec(item.message || '') || [])[1] || '';
    const preset = OFFER_DETAILS[code];
    const live = typeof getOfferByCode === 'function' && code ? getOfferByCode(code) : null;
    const expiry = /(?:before|until|by)\s+(\d{1,2}\s+[A-Za-z]+)/i.exec(item.message || '');
    const rows = [...(preset?.rows || [])];
    if (expiry) rows.push(['Expires', expiry[1]]);
    return {
      screenTitle: 'Offer details',
      tone: TONES.offer,
      icon: 'pricetag',
      heading: preset?.title || live?.title || item.title,
      sub: item.message,
      status: expiry ? 'Expiring soon' : 'Active',
      couponCode: code,
      sections: rows.length ? [{ title: 'Offer details', rows }] : [],
      notes: preset?.terms || ['Terms apply. The discount is shown at checkout.'],
      notesTitle: 'Terms & conditions',
    };
  }

  // payment (success / failed)
  const failed = /fail|declin|unable|could not|couldn't/.test(text);
  const amount = amountFrom(item);
  return {
    screenTitle: failed ? 'Payment details' : 'Payment receipt',
    tone: failed ? TONES.failed : TONES.success,
    icon: failed ? 'close-circle' : 'checkmark-circle',
    heading: item.title,
    sub: item.message,
    status: failed ? 'Failed' : 'Successful',
    failed,
    amount,
    orderId: item.orderId,
    sections: [
      {
        title: failed ? 'Attempt details' : 'Payment details',
        rows: [
          ['Amount', amount != null ? `₹${amount}` : '—'],
          ['Payment method', methodFrom(item)],
          ['Status', failed ? 'Failed' : 'Successful', !failed],
          ['Transaction ID', item.transactionId || mockRef('TXN', item.id)],
          ['Date', dateLabel(item)],
        ],
      },
    ],
    notes: failed
      ? [
          'Your bank or UPI app could not complete the payment.',
          'If any amount was debited, it is usually refunded within 5–7 business days.',
        ]
      : null,
    notesTitle: failed ? 'What happened' : undefined,
  };
}

/* -------------------------------------------------------------------------- */
/*  Small UI pieces                                                            */
/* -------------------------------------------------------------------------- */

const Card = ({ title, children }) => (
  <View style={styles.card}>
    {title ? <Text style={styles.cardTitle}>{title}</Text> : null}
    {children}
  </View>
);

const Row = ({ label, value, green, bold }) => (
  <View style={styles.row}>
    <Text style={[styles.rowLabel, bold && styles.rowBold]}>{label}</Text>
    <Text style={[styles.rowValue, green && { color: colors.teal }, bold && styles.rowBold]} selectable>
      {value}
    </Text>
  </View>
);

function Timeline({ steps, stage, tone }) {
  return (
    <View style={{ marginTop: 4 }}>
      {steps.map((label, i) => {
        const done = i < stage;
        const current = i === stage;
        const last = i === steps.length - 1;
        const dotColor = done || current ? (current ? colors.orange : colors.teal) : colors.border;
        return (
          <View key={label} style={styles.stepRow}>
            <View style={styles.stepRail}>
              <View style={[styles.stepDot, { backgroundColor: dotColor }]}>
                {done ? <Ionicons name="checkmark" size={10} color={colors.white} /> : null}
                {current ? <View style={styles.stepInner} /> : null}
              </View>
              {!last && <View style={[styles.stepLine, done && { backgroundColor: colors.teal }]} />}
            </View>
            <Text style={[styles.stepText, (done || current) && { color: colors.ink, fontWeight: '800' }]}>
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*  Screen                                                                     */
/* -------------------------------------------------------------------------- */

export default function NotificationDetailScreen({ navigation, route }) {
  const { notification: item, kind = 'order' } = route.params || {};
  const { orders, membershipPayments = [], cart, addItemsToCart } = useShop();

  const pop = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 120, delay: 150, useNativeDriver: true }),
    ]).start();
  }, [fade, pop]);

  const summary = useMemo(
    () => (item ? buildSummary(item, kind, { orders, membershipPayments }) : null),
    [item, kind, orders, membershipPayments]
  );

  if (!summary) {
    return (
      <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={styles.cardTitle}>Notification not found</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 14 }}>
          <Text style={styles.link}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const { tone } = summary;

  const shareReceipt = () => {
    const lines = (summary.sections || [])
      .flatMap((s) => s.rows)
      .map(([l, v]) => `${l}: ${v}`);
    Share.share({ message: `YUDU Food · ${summary.heading}\n${lines.join('\n')}` }).catch(() => {});
  };

  const reorder = () => {
    const result = summary.order ? addItemsToCart(summary.order.items) : { added: 0 };
    if (result.added) safeNavigate(navigation, ROUTES.cart);
    else Alert.alert('Cannot reorder', 'Some items from this order are no longer available.');
  };

  const actions = (() => {
    if (kind === 'order') {
      const live = summary.stage >= 1 && summary.stage <= 3;
      const track = { label: 'Track order', icon: 'bicycle', onPress: () => safeNavigate(navigation, ROUTES.orderTracking, { orderId: summary.orderId }) };
      const again = { label: 'Reorder', icon: 'refresh', onPress: reorder };
      return live ? [{ ...track, primary: true }, again] : [{ ...again, primary: true }];
    }
    if (kind === 'payment' && summary.failed) {
      return [
        {
          label: 'Retry payment',
          icon: 'card',
          primary: true,
          onPress: () =>
            cart.length ? safeNavigate(navigation, ROUTES.checkout) : safeNavigate(navigation, ROUTES.restaurants),
        },
      ];
    }
    if (kind === 'offer') {
      return [
        {
          label: cart.length ? 'Apply in cart' : 'Order now',
          icon: 'flash',
          primary: true,
          onPress: () =>
            cart.length
              ? safeNavigate(navigation, ROUTES.cart, { couponCode: summary.couponCode })
              : safeNavigate(navigation, ROUTES.restaurants),
        },
        { label: 'View all offers', icon: 'pricetags', onPress: () => safeNavigate(navigation, ROUTES.offers) },
      ];
    }
    return [{ label: 'Share receipt', icon: 'share-outline', primary: true, onPress: shareReceipt }];
  })();

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.75}>
          <Ionicons name="arrow-back" size={22} color={colors.ink} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{summary.screenTitle}</Text>
          <Text style={styles.headerSub}>{item.time || dateLabel(item)}</Text>
        </View>
      </View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        style={{ opacity: fade }}
      >
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: tone.bg }]}>
          <Animated.View style={[styles.heroIcon, { backgroundColor: tone.fg, transform: [{ scale: pop }] }]}>
            <Ionicons name={summary.icon} size={30} color={colors.white} />
          </Animated.View>
          <Text style={styles.heroTitle}>{summary.heading}</Text>
          {summary.amount != null ? <Text style={[styles.heroAmount, { color: tone.fg }]}>₹{summary.amount}</Text> : null}
          <View style={[styles.statusPill, { borderColor: tone.fg }]}>
            <Text style={[styles.statusText, { color: tone.fg }]}>{summary.status}</Text>
          </View>
          <Text style={styles.heroSub}>{summary.sub}</Text>

          {summary.couponCode ? (
            <View style={[styles.ticket, { borderColor: tone.fg }]}>
              <Text style={[styles.ticketCode, { color: tone.fg }]} selectable>
                {summary.couponCode}
              </Text>
            </View>
          ) : null}
        </View>

        {summary.timeline ? (
          <Card title={kind === 'refund' ? 'Refund progress' : 'Order progress'}>
            <Timeline steps={summary.timeline} stage={summary.stage} tone={tone} />
          </Card>
        ) : null}

        {summary.items && summary.items.length ? (
          <Card title="Items ordered">
            {summary.items.map((i, idx) => (
              <View key={`${i.name}-${idx}`} style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{i.name}</Text>
                  {i.meta ? <Text style={styles.itemMeta}>{i.meta}</Text> : null}
                </View>
                {i.price != null ? <Text style={styles.rowValue}>₹{i.price}</Text> : null}
              </View>
            ))}
          </Card>
        ) : null}

        {(summary.sections || []).map((s) => (
          <Card key={s.title} title={s.title}>
            {s.rows.map(([l, v, green]) => (
              <Row key={l} label={l} value={v} green={green} />
            ))}
          </Card>
        ))}

        {summary.bill ? (
          <Card title="Bill details">
            {summary.bill.map(([l, v, green, bold]) => (
              <Row key={l} label={l} value={v} green={green} bold={bold} />
            ))}
          </Card>
        ) : null}

        {summary.perks ? (
          <Card title="Your Gold benefits">
            {summary.perks.map((p) => (
              <View key={p} style={styles.noteRow}>
                <Ionicons name="checkmark-circle" size={16} color={colors.teal} />
                <Text style={styles.noteText}>{p}</Text>
              </View>
            ))}
          </Card>
        ) : null}

        {summary.notes ? (
          <Card title={summary.notesTitle || 'Good to know'}>
            {summary.notes.map((n) => (
              <View key={n} style={styles.noteRow}>
                <Ionicons name="information-circle-outline" size={16} color={colors.muted} />
                <Text style={styles.noteText}>{n}</Text>
              </View>
            ))}
          </Card>
        ) : null}
      </Animated.ScrollView>

      <View style={styles.footer}>
        {actions.map((a) => (
          <TouchableOpacity
            key={a.label}
            activeOpacity={0.85}
            onPress={a.onPress}
            style={[styles.action, a.primary ? styles.actionPrimary : styles.actionSecondary]}
          >
            <Ionicons name={a.icon} size={17} color={a.primary ? colors.white : colors.orangeDeep} />
            <Text style={[styles.actionText, !a.primary && { color: colors.orangeDeep }]}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*  Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 48,
    paddingBottom: 15,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 37,
    height: 37,
    borderRadius: 13,
    backgroundColor: colors.vanilla,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '900', color: colors.ink },
  headerSub: { fontSize: 10, color: colors.muted, marginTop: 3 },
  content: { padding: 15, paddingBottom: 110 },

  hero: { borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 12 },
  heroIcon: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 17, fontWeight: '900', color: colors.ink, marginTop: 12, textAlign: 'center' },
  heroAmount: { fontSize: 30, fontWeight: '900', marginTop: 6 },
  statusPill: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 11,
    paddingVertical: 4,
    marginTop: 8,
    backgroundColor: '#FFFFFFB3',
  },
  statusText: { fontSize: 10, fontWeight: '900' },
  heroSub: { fontSize: 12, lineHeight: 19, color: colors.muted, textAlign: 'center', marginTop: 12 },
  ticket: {
    marginTop: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 10,
    backgroundColor: colors.white,
  },
  ticketCode: { fontSize: 18, fontWeight: '900', letterSpacing: 2 },

  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 13, fontWeight: '900', color: colors.ink, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 7, gap: 12 },
  rowLabel: { fontSize: 11, color: colors.muted },
  rowValue: { fontSize: 11, color: colors.ink, fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  rowBold: { fontSize: 13, fontWeight: '900', color: colors.ink },
  itemName: { fontSize: 12, fontWeight: '800', color: colors.ink },
  itemMeta: { fontSize: 10, color: colors.muted, marginTop: 3 },

  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stepRail: { alignItems: 'center', width: 18 },
  stepDot: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  stepInner: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.white },
  stepLine: { width: 2, height: 22, backgroundColor: colors.border },
  stepText: { fontSize: 12, color: colors.muted, paddingTop: 1, paddingBottom: 18 },

  noteRow: { flexDirection: 'row', gap: 8, paddingVertical: 5, alignItems: 'flex-start' },
  noteText: { flex: 1, fontSize: 11, lineHeight: 17, color: colors.muted },
  link: { color: colors.teal, fontWeight: '900' },

  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    padding: 15,
    paddingBottom: 24,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    elevation: 10,
  },
  action: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  actionPrimary: { backgroundColor: colors.orange },
  actionSecondary: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.orange },
  actionText: { color: colors.white, fontSize: 12.5, fontWeight: '900' },
});