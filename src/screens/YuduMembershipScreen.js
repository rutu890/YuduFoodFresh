import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../constants/colors';
import { useShop } from '../context/ShopContext';
import BottomTabBar from '../components/BottomTabBar';

export default function YuduMembershipScreen({ navigation }) {
    const {
        isGoldMember,
        goldPlan,
        activateGoldMembership,
    } = useShop();
    const [annual, setAnnual] = useState(true);
    const perks = ['Unlimited free delivery on orders above ₹149', 'Extra 10% off at 250+ partner restaurants', 'Zero surge pricing during peak rush hours'];
    const annualPerks = ['Unlimited free delivery on orders above ₹149', 'Up to 20% off at 400+ premium dining spots', 'Priority kitchen routing & VIP support', 'Surprise ₹250 birthday voucher included'];
    const buy = () =>
        Alert.alert(
            "Confirm plan",
            `Activate demo ${annual ? "Annual ₹699/year" : "Monthly ₹99/month"
            } YUDU Gold membership?`,
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Confirm",
                    onPress: () => {
                        activateGoldMembership(annual ? "annual" : "monthly");

                        Alert.alert(
                            "Welcome to YUDU Gold",
                            "Demo membership activated.",
                            [
                                {
                                    text: "Done",
                                    onPress: () => navigation.goBack(),
                                },
                            ]
                        );
                    },
                },
            ]
        );
    return <View style={s.root}><ScrollView contentContainerStyle={s.pad}>
        <TouchableOpacity style={s.back} onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={20} /><Text style={s.head}>YUDU Membership</Text></TouchableOpacity>
        <LinearGradient colors={['#FFF0D2', '#FFE0A0']} style={s.hero}><Text style={s.tag}>✦ {isGoldMember ? 'ACTIVE GOLD MEMBER' : 'MEMBERSHIP PREVIEW'}</Text><Text style={s.gold}>YUDU Gold</Text><Text style={s.copy}>Unlock unlimited free deliveries and VIP restaurant perks.</Text><View style={s.row}><Text>Membership status</Text><Text style={s.bold}>{isGoldMember ? 'Active' : 'Not subscribed'}</Text></View><View style={s.row}><Text>Cancellation</Text><Text style={s.bold}>Anytime</Text></View></LinearGradient>
        <Text style={s.section}>Choose or Switch Plan</Text>
        <TouchableOpacity onPress={() => setAnnual(false)} style={[s.plan, !annual && s.selected]}><View style={s.row}><View><Text style={s.planTitle}>Monthly Plan</Text><Text style={s.copy}>Flexible rolling commitment</Text></View><Text style={s.price}>₹99<Text style={s.copy}> / month</Text></Text></View>{perks.map(x => <Text style={s.perk} key={x}>✓  {x}</Text>)}{!annual && <Text style={s.chosen}>SELECTED PLAN</Text>}</TouchableOpacity>
        <TouchableOpacity onPress={() => setAnnual(true)} style={[s.plan, annual && s.selected]}><Text style={s.tag}>SAVE 40% · BEST VALUE</Text><View style={s.row}><View><Text style={s.planTitle}>Annual VIP Plan</Text><Text style={s.copy}>Billed yearly (₹699)</Text></View><Text style={[s.price, { color: '#6A2BC1' }]}>₹699<Text style={s.copy}> / year</Text></Text></View>{annualPerks.map(x => <Text style={s.perk} key={x}>✓  {x}</Text>)}{annual && <Text style={s.chosen}>SELECTED PLAN</Text>}</TouchableOpacity>
        <Text style={s.section}>Membership Perks Comparison</Text>{[['Delivery Fee', 'Standard ₹35–₹60/order', 'YUDU Gold FREE (₹149+)'], ['Peak / Weather Surge', 'Applies up to ₹40', 'Zero Surge Ever'], ['Exclusive Discounts', 'Standard coupons', 'Extra 10%–20%']].map(r => <View style={s.compare} key={r[0]}><Text style={s.bold}>{r[0]}</Text><View style={s.row}><Text style={s.cell}>{r[1]}</Text><Text style={[s.cell, s.goldCell]}>{r[2]}</Text></View></View>)}
        <Text style={s.section}>VIP Partner Spots</Text><View style={s.partners}>{['The Roastery', 'Bowl Bazaar', 'Pizza Point', 'Spice House'].map(x => <Text style={s.partner} key={x}>{x}</Text>)}</View><Text style={s.copy}>Transparent pricing. Demo only: no real payment is processed.</Text>
    </ScrollView><View style={s.footer}>{isGoldMember ? <Text style={s.active}>✓ YUDU Gold membership active</Text> : <TouchableOpacity style={s.button} onPress={buy}><Text style={s.buttonText}>Upgrade to {annual ? 'Annual' : 'Monthly'} Gold  ↗</Text></TouchableOpacity>}</View><BottomTabBar navigation={navigation} active="Profile" cartCount={0} /></View>;
}
const s = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.soft }, pad: { padding: 16, paddingBottom: 24 }, back: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }, head: { fontSize: 20, fontWeight: '900', color: colors.ink }, hero: { padding: 17, borderRadius: 18, marginBottom: 17 }, tag: { fontSize: 9, fontWeight: '900', color: '#875300', backgroundColor: '#F8DFA8', padding: 6, borderRadius: 9, alignSelf: 'flex-start' }, gold: { fontSize: 24, fontWeight: '900', color: '#6D4300', marginTop: 9 }, copy: { fontSize: 10, color: colors.muted, marginTop: 3, lineHeight: 15 }, row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 8 }, bold: { fontWeight: '800', fontSize: 11, color: colors.ink }, section: { fontSize: 15, fontWeight: '900', color: colors.ink, marginVertical: 10 }, plan: { backgroundColor: '#fff', padding: 14, borderRadius: 15, borderWidth: 1, borderColor: colors.border, marginBottom: 12 }, selected: { borderColor: '#8C4BE5', borderWidth: 1.5 }, planTitle: { fontSize: 14, fontWeight: '900', color: colors.ink }, price: { fontSize: 18, fontWeight: '900', color: colors.ink }, perk: { fontSize: 10, color: colors.ink, marginTop: 7 }, chosen: { fontSize: 9, color: '#6A2BC1', fontWeight: '900', marginTop: 8 }, compare: { backgroundColor: '#fff', padding: 12, borderRadius: 12, marginBottom: 8 }, cell: { flex: 1, fontSize: 10, color: colors.muted, backgroundColor: '#F8F5F2', padding: 8, borderRadius: 8 }, goldCell: { backgroundColor: '#F1E5FF', color: '#6123B4', fontWeight: '800' }, partners: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, partner: { backgroundColor: '#fff', padding: 10, borderRadius: 10, fontSize: 10, color: colors.ink }, footer: { padding: 12, backgroundColor: '#fff' }, button: { backgroundColor: '#6A2BC1', padding: 15, borderRadius: 12, alignItems: 'center' }, buttonText: { color: '#fff', fontWeight: '900' }, active: { textAlign: 'center', padding: 12, color: colors.teal, fontWeight: '900' } });
