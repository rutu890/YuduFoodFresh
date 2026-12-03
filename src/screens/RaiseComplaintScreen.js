
import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../constants/colors';
import BottomTabBar from '../components/BottomTabBar';
import { useShop } from '../context/ShopContext';

const CATEGORIES = [
  'Missing item',
  'Wrong item',
  'Delayed delivery',
  'Payment issue',
  'Food quality',
  'Other',
];

const demoOrders = [
  { id: 'ORD-1042', restaurant: 'The Food Studio', total: 349 },
  { id: 'ORD-1038', restaurant: 'Pizza Avenue', total: 529 },
];

function FieldLabel({ children, required }) {
  return (
    <Text style={styles.label}>
      {children}
      {required ? <Text style={styles.required}> *</Text> : null}
    </Text>
  );
}

function ErrorText({ message }) {
  if (!message) return null;
  return <Text style={styles.errorText}>{message}</Text>;
}

export default function RaiseComplaintScreen({ navigation }) {
  const shop = useShop();
  const orders = shop.orders?.length ? shop.orders : demoOrders;

  const [orderId, setOrderId] = useState(String(orders[0]?.id ?? ''));
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const buttonScale = useRef(new Animated.Value(1)).current;
  const introOpacity = useRef(new Animated.Value(0)).current;
  const introTranslate = useRef(new Animated.Value(12)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(introOpacity, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
      Animated.spring(introTranslate, {
        toValue: 0,
        useNativeDriver: true,
        speed: 16,
        bounciness: 3,
      }),
    ]).start();
  }, [introOpacity, introTranslate]);

  const selectedOrder = useMemo(
    () => orders.find((item) => String(item.id) === orderId) || orders[0],
    [orders, orderId]
  );

  const validate = () => {
    const next = {};
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    if (!orderId) next.order = 'Please select an order.';
    if (cleanTitle.length < 5) {
      next.title = 'Enter at least 5 characters.';
    } else if (cleanTitle.length > 100) {
      next.title = 'Keep the title under 100 characters.';
    }

    if (cleanDescription.length < 10) {
      next.description = 'Please explain the issue in at least 10 characters.';
    } else if (cleanDescription.length > 500) {
      next.description = 'Description cannot exceed 500 characters.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitComplaint = () => {
    if (submitting || !validate()) return;

    setSubmitting(true);

    const now = new Date();
    const request = {
      id: `YUDU-${now.getTime().toString().slice(-7)}`,
      orderId: selectedOrder?.id ?? orderId,
      order: selectedOrder?.id ?? orderId,
      restaurant: selectedOrder?.restaurant ?? 'Selected order',
      category,
      title: title.trim(),
      description: description.trim(),
      status: 'In Progress',
      date: now.toISOString(),
      createdAt: now.toISOString(),
      timeline: [
        {
          title: 'Complaint submitted',
          description: 'Your complaint has been received.',
          date: now.toISOString(),
          completed: true,
        },
        {
          title: 'Support review',
          description: 'Our support team will review the details.',
          completed: false,
        },
        {
          title: 'Resolution',
          description: 'We will update you when the issue is resolved.',
          completed: false,
        },
      ],
    };

    try {
      if (typeof shop.addRequest !== 'function') {
        throw new Error('addRequest is not available in ShopContext');
      }

      shop.addRequest(request);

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
        'Complaint submitted',
        `Your reference number is ${request.id}. You can track its progress.`,
        [
          {
            text: 'Track request',
            onPress: () =>
              navigation.replace('TrackRequests', { requestId: request.id }),
          },
        ],
        { cancelable: false }
      );
    } catch (error) {
      Alert.alert(
        'Unable to submit',
        'Please check your ShopContext integration and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderOrderOption = (order) => {
    const active = String(order.id) === orderId;

    return (
      <TouchableOpacity
        key={String(order.id)}
        activeOpacity={0.8}
        onPress={() => {
          setOrderId(String(order.id));
          setErrors((prev) => ({ ...prev, order: undefined }));
        }}
        style={[styles.orderOption, active && styles.orderOptionActive]}
      >
        <View style={[styles.radio, active && styles.radioActive]}>
          {active ? <View style={styles.radioInner} /> : null}
        </View>
        <View style={styles.orderText}>
          <Text style={styles.orderName}>{order.restaurant || 'Order'}</Text>
          <Text style={styles.orderMeta}>
            {order.id} {order.total ? `· ₹${order.total}` : ''}
          </Text>
        </View>
        <Ionicons
          name="receipt-outline"
          size={19}
          color={active ? colors.orange : colors.muted}
        />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.cream} />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Go back"
        >
          <Ionicons name="chevron-back" size={22} color={colors.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Raise a complaint</Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={{
              opacity: introOpacity,
              transform: [{ translateY: introTranslate }],
            }}
          >
            <LinearGradient
              colors={gradients.warm}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.hero}
            >
              <View style={styles.heroIcon}>
                <Ionicons
                  name="chatbox-ellipses-outline"
                  size={25}
                  color={colors.white}
                />
              </View>
              <Text style={styles.heroTitle}>We’re here to help</Text>
              <Text style={styles.heroDescription}>
                Tell us what went wrong. Our support team will look into it.
              </Text>
            </LinearGradient>

            <View style={styles.formCard}>
              <FieldLabel required>Choose order</FieldLabel>
              {orders.map(renderOrderOption)}
              <ErrorText message={errors.order} />

              <FieldLabel required>Issue category</FieldLabel>
              <View style={styles.categoryWrap}>
                {CATEGORIES.map((item) => {
                  const active = category === item;
                  return (
                    <TouchableOpacity
                      key={item}
                      onPress={() => setCategory(item)}
                      activeOpacity={0.8}
                      style={[
                        styles.categoryChip,
                        active && styles.categoryChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          active && styles.categoryTextActive,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <FieldLabel required>Complaint title</FieldLabel>
              <TextInput
                value={title}
                onChangeText={(value) => {
                  setTitle(value);
                  if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
                }}
                placeholder="Example: Item missing from my order"
                placeholderTextColor={colors.muted}
                maxLength={100}
                style={[styles.input, errors.title && styles.inputError]}
                returnKeyType="next"
              />
              <View style={styles.helperRow}>
                <ErrorText message={errors.title} />
                <Text style={styles.counter}>{title.length}/100</Text>
              </View>

              <FieldLabel required>Description</FieldLabel>
              <TextInput
                value={description}
                onChangeText={(value) => {
                  setDescription(value);
                  if (errors.description) {
                    setErrors((p) => ({ ...p, description: undefined }));
                  }
                }}
                placeholder="Share the details so we can resolve this faster..."
                placeholderTextColor={colors.muted}
                maxLength={500}
                multiline
                textAlignVertical="top"
                style={[
                  styles.input,
                  styles.descriptionInput,
                  errors.description && styles.inputError,
                ]}
              />
              <View style={styles.helperRow}>
                <ErrorText message={errors.description} />
                <Text style={styles.counter}>{description.length}/500</Text>
              </View>

              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <TouchableOpacity
                  onPress={submitComplaint}
                  activeOpacity={0.85}
                  disabled={submitting}
                >
                  <LinearGradient
                    colors={gradients.warm}
                    style={[styles.submitButton, submitting && styles.disabled]}
                  >
                    <Text style={styles.submitText}>
                      {submitting ? 'Submitting…' : 'Submit complaint'}
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={18}
                      color={colors.white}
                    />
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              <View style={styles.privacyNote}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={16}
                  color={colors.teal}
                />
                <Text style={styles.privacyText}>
                  Your complaint details are used to help resolve your issue.
                </Text>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomTabBar navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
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
    color: colors.ink,
    fontSize: 18,
    fontWeight: '800',
  },
  headerSpacer: { width: 42 },
  content: { paddingHorizontal: 16, paddingBottom: 28 },
  hero: {
    padding: 22,
    borderRadius: 24,
    marginBottom: 18,
  },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  heroTitle: { color: colors.white, fontSize: 22, fontWeight: '900' },
  heroDescription: {
    color: colors.white,
    opacity: 0.92,
    marginTop: 6,
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    color: colors.ink,
    fontWeight: '800',
    fontSize: 14,
    marginTop: 18,
    marginBottom: 9,
  },
  required: { color: colors.orange },
  orderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  orderOptionActive: {
    borderColor: colors.orange,
    backgroundColor: colors.vanilla,
  },
  radio: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  radioActive: { borderColor: colors.orange },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.orange,
  },
  orderText: { flex: 1 },
  orderName: { color: colors.ink, fontWeight: '700' },
  orderMeta: { color: colors.muted, fontSize: 12, marginTop: 3 },
  categoryWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.vanilla,
    borderColor: colors.orange,
  },
  categoryText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  categoryTextActive: { color: colors.orangeDeep },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: colors.ink,
    fontSize: 14,
    backgroundColor: colors.white,
  },
  inputError: { borderColor: colors.coral },
  descriptionInput: { minHeight: 130 },
  helperRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    minHeight: 20,
    marginTop: 5,
  },
  errorText: { color: colors.coral, fontSize: 12, flex: 1 },
  counter: { color: colors.muted, fontSize: 11, marginLeft: 8 },
  submitButton: {
    marginTop: 22,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  disabled: { opacity: 0.65 },
  submitText: { color: colors.white, fontSize: 15, fontWeight: '900' },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  privacyText: { color: colors.muted, fontSize: 11, flex: 1, lineHeight: 16 },
});
