import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../components/AppHeader';
import PrimaryButton from '../components/PrimaryButton';
import { useShop } from '../context/ShopContext';
import { colors } from '../constants/colors';
import { menuItems } from '../data/catalog';

import {
  validateCoupon,
  calculateCouponDiscount,
  getOfferByCode,
} from '../data/offersData';

export default function CartScreen({ navigation, route }) {
  const {
    cart,
    changeQuantity,
    removeFromCart,
    addToCart,
  } = useShop();




  const [coupon, setCoupon] = useState(
    route?.params?.couponCode || ''
  );
  const [appliedOffer, setAppliedOffer] = useState(null);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponError, setCouponError] = useState(false);

  const subtotal = useMemo(
    () => cart.reduce((total, item) => total + item.price * item.quantity, 0),
    [cart]
  );

  const deliveryFee = cart.length > 0 ? 25 : 0;
  const taxes = cart.length > 0 ? 43 : 0;

  const discount = appliedOffer
    ? calculateCouponDiscount(appliedOffer, subtotal)
    : 0;

  const freeDeliveryDiscount =
    appliedOffer?.type === 'freeDelivery' ? deliveryFee : 0;

  const total = Math.max(
    0,
    subtotal + deliveryFee + taxes - discount - freeDeliveryDiscount
  );

  
// RECOMMENDATION AND DELIVERY STATES
const [activeMealTab, setActiveMealTab] = useState('Popular');
const [deliverySlot, setDeliverySlot] = useState('20–25 mins');
const [instruction, setInstruction] = useState('');

// MEAL RECOMMENDATIONS
const mealRecommendations = {
  Popular: menuItems.filter(
    (item) => !['Beverages', 'Sides'].includes(item.category)
  ),
  Beverages: menuItems.filter(
    (item) => item.category === 'Beverages'
  ),
  Sides: menuItems.filter(
    (item) => item.category === 'Sides'
  ),
};

const currentRecommendations =
  mealRecommendations[activeMealTab] || [];

// SAVINGS
const totalSavings = discount + freeDeliveryDiscount;


  // // SAVINGS
  // const totalSavings =
  //   discount + freeDeliveryDiscount;

  // const [activeMealTab, setActiveMealTab] = useState('Popular');
  // const [deliverySlot, setDeliverySlot] = useState('20–25 mins');
  // const [instruction, setInstruction] = useState('');

  const handleApplyCoupon = (code = coupon) => {
    const result = validateCoupon(code, subtotal);

    if (!result.valid) {
      setAppliedOffer(null);
      setCouponError(true);
      setCouponMessage(result.message);
      return;
    }

    setCoupon(result.offer.code);
    setAppliedOffer(result.offer);
    setCouponError(false);
    setCouponMessage(result.message);
  };

  const handleRemoveCoupon = () => {
    setAppliedOffer(null);
    setCoupon('');
    setCouponError(false);
    setCouponMessage('Coupon removed.');
  };

  useEffect(() => {
    const incomingCode = route?.params?.couponCode;

    if (!incomingCode) return;

    setCoupon(incomingCode.toUpperCase());

    const result = validateCoupon(incomingCode, subtotal);

    if (!result.valid) {
      setAppliedOffer(null);
      setCouponError(true);
      setCouponMessage(result.message);
      return;
    }

    setAppliedOffer(result.offer);
    setCouponError(false);
    setCouponMessage(result.message);
  }, [route?.params?.couponCode, subtotal]);




  return <View style={styles.screen}>
    <AppHeader title="Your cart" subtitle={`${cart.length} items in your bag`} navigation={navigation} />
    <ScrollView contentContainerStyle={styles.content}>
      {cart.length === 0 ? <View style={styles.empty}><Ionicons name="basket-outline" size={55} color={colors.teal} /><Text style={styles.emptyTitle}>Your cart is waiting</Text><Text style={styles.muted}>Add something delicious to get started.</Text><PrimaryButton title="Explore restaurants" onPress={() => navigation.navigate('Restaurants')} style={{ marginTop: 18 }} /></View> :
        <>
          {cart.map(item => <View key={item.key} style={styles.item}>
            <Image source={{ uri: item.image }} style={styles.image} />
            <View style={{ flex: 1 }}><Text style={styles.name}>{item.name}</Text><Text style={styles.muted}>{item.portion || 'Regular'}{item.extras?.length ? ` · ${item.extras.join(', ')}` : ''}</Text><TouchableOpacity onPress={() => removeFromCart(item.key)}><Text style={styles.remove}>Remove</Text></TouchableOpacity></View>
            <View style={styles.right}><View style={styles.stepper}><TouchableOpacity onPress={() => changeQuantity(item.key, -1)}><Text style={styles.step}>−</Text></TouchableOpacity><Text style={styles.qty}>{item.quantity}</Text><TouchableOpacity onPress={() => changeQuantity(item.key, 1)}><Text style={styles.step}>＋</Text></TouchableOpacity></View><Text style={styles.price}>₹{item.price * item.quantity}</Text></View>
          </View>)}

          {/* ORDER SAVINGS */}
          {appliedOffer && totalSavings > 0 && (
            <View style={styles.savingsBanner}>
              <Ionicons name="pricetag" size={18} color="#2876C7" />
              <Text style={styles.savingsText}>
                You saved ₹{totalSavings.toFixed(0)} on this order!
              </Text>
            </View>
          )}


          {/* COMPLETE YOUR MEAL */}
          <View style={styles.recommendationSection}>
            <View style={styles.recommendationHeading}>
              <View style={styles.recommendationIcon}>
                <Ionicons name="restaurant-outline" size={19} color={colors.ink} />
              </View>
              <Text style={styles.recommendationTitle}>
                Complete your meal with
              </Text>
            </View>

            <View style={styles.mealTabs}>
              {['Popular', 'Beverages', 'Sides'].map((tab) => (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveMealTab(tab)}
                  style={[
                    styles.mealTab,
                    activeMealTab === tab && styles.mealTabActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.mealTabText,
                      activeMealTab === tab && styles.mealTabTextActive,
                    ]}
                  >
                    {tab}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recommendationList}
            >
              {currentRecommendations.map((item) => {
                const alreadyAdded = cart.some(
                  (cartItem) => cartItem.id === item.id
                );

                return (
                  <View key={item.id} style={styles.recommendationCard}>
                    <Image
                      source={{ uri: item.image }}
                      style={styles.recommendationImage}
                    />

                    <View style={styles.vegIndicator}>
                      <View
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: 4,
                          backgroundColor: item.veg ? '#159447' : '#D93636',
                        }}
                      />
                    </View>

                    <TouchableOpacity
                      style={styles.addRecommendation}
                      onPress={() =>
                        addToCart({
                          ...item,
                          portion: 'Regular',
                          extras: [],
                        })
                      }
                    >
                      <Ionicons
                        name="add"
                        size={22}
                        color={colors.teal}
                      />
                    </TouchableOpacity>

                    <Text numberOfLines={2} style={styles.recommendationName}>
                      {item.name}
                    </Text>

                    <Text style={styles.recommendationPrice}>
                      ₹{item.price}
                    </Text>

                    {alreadyAdded && (
                      <Text style={styles.alreadyAddedText}>
                        Added to cart
                      </Text>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          </View>
{/* GOLD MEMBERSHIP PROMOTION */}
<View style={styles.goldBanner}>
  <View style={{ flex: 1 }}>
    <Text style={styles.goldTitle}>
      Save ₹24 with free delivery
    </Text>

    <Text style={styles.goldDescription}>
      Add Gold at ₹1 for 3 months
    </Text>

    <TouchableOpacity
      onPress={() => navigation.navigate('Offers')}
    >
      <Text style={styles.learnMore}>
        Learn More ›
      </Text>
    </TouchableOpacity>
  </View>

  <TouchableOpacity
    style={styles.goldApplyButton}
    onPress={() => navigation.navigate('Offers')}
  >
    <Text style={styles.goldApplyText}>APPLY</Text>
  </TouchableOpacity>
</View>

          <View style={styles.couponBox}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>Apply coupon</Text>

              <TextInput
                value={coupon}
                onChangeText={(value) => {
                  setCoupon(value.toUpperCase());
                  setAppliedOffer(null);
                  setCouponMessage('');
                  setCouponError(false);
                }}
                autoCapitalize="characters"
                autoCorrect={false}
                placeholder="Enter coupon code"
                placeholderTextColor={colors.muted}
                maxLength={20}
                style={[
                  styles.couponInput,
                  couponError && styles.couponInputError,
                ]}
              />

              {couponMessage ? (
                <Text
                  style={[
                    styles.couponMessage,
                    couponError
                      ? styles.couponErrorText
                      : styles.couponSuccessText,
                  ]}
                >
                  {couponMessage}
                </Text>
              ) : null}
            </View>

            {appliedOffer ? (
              <TouchableOpacity onPress={handleRemoveCoupon}>
                <Text style={styles.removeCoupon}>Remove</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => handleApplyCoupon()}
                activeOpacity={0.75}
              >
                <Text style={styles.apply}>Apply</Text>
              </TouchableOpacity>
            )}
          </View>

          {appliedOffer ? (
            <View style={styles.appliedCoupon}>
              <Ionicons
                name="checkmark-circle"
                size={17}
                color={colors.teal}
              />
             <View style={{ flex: 1 }}>
  <Text style={styles.appliedCouponText}>
    You saved ₹{totalSavings.toFixed(0)} with '{appliedOffer.code}'
  </Text>

  <TouchableOpacity
    onPress={() => navigation.navigate('Offers')}
  >
    <Text style={styles.viewCoupons}>
      View all coupons ›
    </Text>
  </TouchableOpacity>
</View>

<TouchableOpacity onPress={handleRemoveCoupon}>
  <Text style={styles.removeCoupon}>Remove</Text>
</TouchableOpacity>
            </View>
          ) : null}

{/* DELIVERY DETAILS */}
<View style={styles.deliveryCard}>
  <View style={styles.deliveryRow}>
    <Ionicons name="flash" size={19} color={colors.teal} />

    <View style={{ flex: 1 }}>
      <Text style={styles.deliveryText}>
        Delivery in{' '}
        <Text style={styles.deliveryHighlight}>
          {deliverySlot}
        </Text>
      </Text>

      <TouchableOpacity
        onPress={() =>
          Alert.alert('Schedule delivery', 'Choose your delivery time', [
            {
              text: 'As soon as possible',
              onPress: () => setDeliverySlot('20–25 mins'),
            },
            {
              text: 'In 45 minutes',
              onPress: () => setDeliverySlot('45 minutes'),
            },
            {
              text: 'In 60 minutes',
              onPress: () => setDeliverySlot('60 minutes'),
            },
            { text: 'Cancel', style: 'cancel' },
          ])
        }
      >
        <Text style={styles.scheduleText}>
          Want this later? Schedule it
        </Text>
      </TouchableOpacity>
    </View>

    <Ionicons name="chevron-forward" size={17} color={colors.muted} />
  </View>

  <View style={styles.deliveryDivider} />

  <View style={styles.deliveryRow}>
    <Ionicons name="location-outline" size={19} color={colors.muted} />

    <View style={{ flex: 1 }}>
      <Text style={styles.deliveryText}>Delivery at Home</Text>
      <Text style={styles.addressPreview}>
        Your saved delivery address
      </Text>
    </View>

    <TouchableOpacity
      onPress={() =>
        Alert.alert(
          'Delivery address',
          'You can edit your delivery address during checkout.'
        )
      }
    >
      <Ionicons name="chevron-forward" size={17} color={colors.muted} />
    </TouchableOpacity>
  </View>

  <Text style={styles.instructionLabel}>
    Add instructions for delivery partner
  </Text>

  <TextInput
    value={instruction}
    onChangeText={setInstruction}
    placeholder="E.g. Ring the bell, leave at the door..."
    placeholderTextColor={colors.muted}
    style={styles.instructionInput}
    multiline
  />
</View>

          <View style={styles.bill}>
            <Text style={styles.billTitle}>Bill details</Text>

            <Bill label="Item total" value={`₹${subtotal}`} />

            <Bill
              label="Delivery fee"
              value={freeDeliveryDiscount > 0 ? 'FREE' : `₹${deliveryFee}`}
              green={freeDeliveryDiscount > 0}
            />

            <Bill label="Taxes & charges" value={`₹${taxes}`} />

            {appliedOffer && appliedOffer.type !== 'freeDelivery' ? (
              <Bill
                label={`Coupon · ${appliedOffer.code}`}
                value={`−₹${discount.toFixed(2)}`}
                green
              />
            ) : null}

            {freeDeliveryDiscount > 0 ? (
              <Bill
                label={`Coupon · ${appliedOffer.code}`}
                value={`−₹${freeDeliveryDiscount}`}
                green
              />
            ) : null}

            <View style={styles.total}>
              <Text style={styles.totalText}>To pay</Text>
              <Text style={styles.totalText}>₹{total.toFixed(2)}</Text>
            </View>
          </View>

        </>}
    </ScrollView>
    {cart.length > 0 && <View style={styles.footer}><View><Text style={styles.muted}>Total payable</Text><Text style={styles.totalText}>₹{total}</Text></View><PrimaryButton title="Checkout →" onPress={() => navigation.navigate('Checkout')} style={{ flex: 1 }} /></View>}
  </View>;
}
function Bill({ label, value, green }) {
  return (
    <View style={styles.billRow}>
      <Text style={[styles.muted, green && { color: colors.teal }]}>
        {label}
      </Text>
      <Text style={[styles.billValue, green && { color: colors.teal }]}>
        {value}
      </Text>
    </View>
  );
}
const styles = StyleSheet.create(
  {
    screen: { flex: 1, backgroundColor: colors.soft, paddingTop: 42 }, content: { padding: 16, paddingBottom: 120 }, item: { backgroundColor: '#fff', borderRadius: 16, padding: 11, flexDirection: 'row', gap: 11, marginBottom: 11, alignItems: 'center' }, image: { width: 75, height: 75, borderRadius: 12, backgroundColor: '#eee' }, name: { fontSize: 12, fontWeight: '900', color: colors.ink }, muted: { fontSize: 10, color: colors.muted, marginTop: 5 }, remove: { fontSize: 10, color: colors.orange, fontWeight: '800', marginTop: 8 }, right: { alignItems: 'flex-end', gap: 9 }, stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.teal, borderRadius: 9, paddingHorizontal: 7, paddingVertical: 3, gap: 9 }, step: { fontSize: 16, color: colors.teal, fontWeight: '900' }, qty: { fontSize: 12, fontWeight: '900' }, price: { fontSize: 12, fontWeight: '900', color: colors.ink }, couponBox: { backgroundColor: '#fff', padding: 15, borderRadius: 15, flexDirection: 'row', alignItems: 'center', marginTop: 6 }, couponInput: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, marginTop: 8, width: 160, fontSize: 12 }, apply: { color: colors.teal, fontWeight: '900' }, bill: { backgroundColor: '#fff', padding: 16, borderRadius: 16, marginTop: 14 }, billTitle: { fontSize: 14, fontWeight: '900', color: colors.ink, marginBottom: 10 }, billRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7 }, billValue: { fontSize: 11, color: colors.ink, fontWeight: '700' }, total: { borderTopWidth: 1, borderColor: colors.border, marginTop: 7, paddingTop: 13, flexDirection: 'row', justifyContent: 'space-between' }, totalText: { fontSize: 16, fontWeight: '900', color: colors.ink }, footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 15, paddingBottom: 25, flexDirection: 'row', alignItems: 'center', gap: 18, elevation: 10 }, empty: { alignItems: 'center', padding: 30, marginTop: 80 }, emptyTitle: { fontSize: 18, fontWeight: '900', color: colors.ink, marginTop: 15 },
    couponInputError: {
      borderColor: colors.coral,
      borderWidth: 1.5,
    },

    couponMessage: {
      fontSize: 10,
      marginTop: 6,
      lineHeight: 15,
    },

    couponErrorText: {
      color: colors.coral,
    },

    couponSuccessText: {
      color: colors.teal,
    },

    removeCoupon: {
      color: colors.coral,
      fontSize: 11,
      fontWeight: '900',
    },

    appliedCoupon: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      paddingHorizontal: 12,
      paddingVertical: 10,
      backgroundColor: '#E5F5F1',
      borderRadius: 10,
      marginTop: 8,
    },

    appliedCouponText: {
      color: colors.tealDeep,
      fontSize: 10,
      fontWeight: '800',
    },

savingsBanner: {
  backgroundColor: '#E7F1FF',
  borderRadius: 12,
  padding: 13,
  flexDirection: 'row',
  alignItems: 'center',
  gap: 9,
  marginBottom: 12,
},
savingsText: {
  color: '#2876C7',
  fontSize: 13,
  fontWeight: '900',
},
recommendationSection: {
  backgroundColor: '#FFFFFF',
  borderRadius: 16,
  padding: 12,
  marginBottom: 13,
},
recommendationHeading: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 10,
  marginBottom: 12,
},
recommendationIcon: {
  width: 34,
  height: 34,
  borderRadius: 18,
  backgroundColor: colors.soft,
  alignItems: 'center',
  justifyContent: 'center',
},
recommendationTitle: {
  fontSize: 13,
  fontWeight: '900',
  color: colors.ink,
},
mealTabs: {
  flexDirection: 'row',
  backgroundColor: '#F1F4F3',
  borderRadius: 25,
  padding: 4,
  marginBottom: 13,
},
mealTab: {
  flex: 1,
  alignItems: 'center',
  paddingVertical: 9,
  borderRadius: 22,
},
mealTabActive: {
  backgroundColor: '#FFFFFF',
},
mealTabText: {
  color: colors.muted,
  fontSize: 11,
  fontWeight: '700',
},
mealTabTextActive: {
  color: colors.ink,
  fontWeight: '900',
},
recommendationList: {
  gap: 12,
  paddingRight: 5,
},
recommendationCard: {
  width: 112,
  position: 'relative',
},
recommendationImage: {
  width: 112,
  height: 82,
  borderRadius: 11,
  backgroundColor: colors.soft,
},
vegIndicator: {
  position: 'absolute',
  top: 6,
  left: 6,
  width: 15,
  height: 15,
  borderRadius: 4,
  borderWidth: 1,
  borderColor: '#159447',
  backgroundColor: '#FFFFFF',
  alignItems: 'center',
  justifyContent: 'center',
},
addRecommendation: {
  position: 'absolute',
  right: 5,
  top: 56,
  width: 30,
  height: 30,
  borderRadius: 8,
  backgroundColor: '#FFFFFF',
  borderWidth: 1,
  borderColor: colors.teal,
  alignItems: 'center',
  justifyContent: 'center',
  elevation: 2,
},
recommendationName: {
  fontSize: 11,
  fontWeight: '800',
  color: colors.ink,
  marginTop: 9,
  minHeight: 29,
},
recommendationPrice: {
  fontSize: 11,
  fontWeight: '800',
  color: colors.ink,
  marginTop: 4,
},
alreadyAddedText: {
  fontSize: 9,
  color: colors.teal,
  marginTop: 3,
  fontWeight: '800',
},
goldBanner: {
  backgroundColor: '#FFF9E9',
  borderRadius: 15,
  padding: 15,
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 13,
  borderWidth: 1,
  borderColor: '#F5E7C4',
},
goldTitle: {
  fontSize: 13,
  fontWeight: '900',
  color: '#2876C7',
},
goldDescription: {
  fontSize: 11,
  color: colors.ink,
  marginTop: 8,
},
learnMore: {
  fontSize: 10,
  color: colors.muted,
  marginTop: 8,
},
goldApplyButton: {
  borderWidth: 1,
  borderColor: colors.teal,
  borderRadius: 9,
  paddingHorizontal: 16,
  paddingVertical: 10,
},
goldApplyText: {
  fontSize: 11,
  fontWeight: '900',
  color: colors.teal,
},
viewCoupons: {
  fontSize: 10,
  color: colors.muted,
  marginTop: 7,
},
deliveryCard: {
  backgroundColor: '#FFFFFF',
  borderRadius: 16,
  padding: 15,
  marginTop: 13,
},
deliveryRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 11,
},
deliveryText: {
  fontSize: 12,
  color: colors.ink,
  fontWeight: '700',
},
deliveryHighlight: {
  color: colors.teal,
  fontWeight: '900',
},
scheduleText: {
  fontSize: 11,
  color: colors.ink,
  textDecorationLine: 'underline',
  marginTop: 8,
},
deliveryDivider: {
  height: 1,
  backgroundColor: colors.border,
  marginVertical: 15,
},
addressPreview: {
  color: colors.muted,
  fontSize: 11,
  marginTop: 6,
},
instructionLabel: {
  fontSize: 11,
  color: colors.ink,
  fontWeight: '800',
  marginTop: 17,
},
instructionInput: {
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: 9,
  padding: 10,
  fontSize: 11,
  color: colors.ink,
  marginTop: 9,
  minHeight: 55,
  textAlignVertical: 'top',
},

  });
