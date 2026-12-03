import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';
import { useShop } from '../context/ShopContext';
import BottomTabBar from '../components/BottomTabBar';
const categories = ['Missing Items', 'Wrong Items', 'Food Quality', 'Delivery Delay', 'Not Delivered', 'Other Issue'];
export default function RaiseComplaintScreen({ navigation }) {
    const { orders = [], addRequest } = useShop();
    const order =
        orders.find((item) =>
['On Delivery', 'Preparing', 'Confirmed', 'Out for Delivery'].includes(item.status)
            ) ||
        orders[0] ||
        {
            id: 'YD-89241',
            restaurant: 'The Italian Corner',
            items: ['Pizza'],
        };
    const [category, setCategory] = useState(categories[0]); const [title, setTitle] = useState('Missing items from delivery'); const [description, setDescription] = useState(''); const submit = () => {
        if (!title.trim()) {
            return Alert.alert(
                'Complaint title required',
                'Please enter a short title for your complaint.'
            );
        }

        if (!description.trim()) {
            return Alert.alert(
                'Describe your issue',
                'Please enter details before submitting.'
            );
        }
        const req = { id: 'CMP-' + Date.now().toString().slice(-6), title, restaurant: order.restaurant, order: order.id, status: 'In Progress', category, description, date: 'Just now', timeline: [['Complaint Submitted', 'Your complaint was received', 'Just now'], ['Under Review', 'A YUDU agent will review your report', 'Pending']] }; addRequest(req); Alert.alert('Complaint submitted', 'Your request has been logged.', [{ text: 'Track Request', onPress: () => navigation.replace('TrackRequests') }]);
    }; return <View style={s.root}><View style={s.header}><TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={20} /></TouchableOpacity><Text style={s.head}>Raise a Complaint</Text><Text style={s.save} onPress={() => Alert.alert('Draft', 'Your form remains on this screen.')}>Save Draft</Text></View><ScrollView contentContainerStyle={s.pad}><View style={s.intro}><Ionicons name="shield-checkmark" color="#6A2BC1" size={20} /><View style={{ flex: 1 }}><Text style={s.bold}>We're here to make it right</Text><Text style={s.meta}>Our care team reviews reports and aims to resolve them within 2 hours.</Text></View></View><Text style={s.section}>1. Related Order · Active Selection</Text><View style={s.order}><Text style={s.bold}>{order.restaurant || 'YUDU Food'}</Text><Text style={s.meta}>#{order.id} · {order.items?.length || 1} item(s)</Text></View><Text style={s.section}>2. Select Category *</Text><View style={s.categories}>{categories.map(c => <TouchableOpacity key={c} onPress={() => setCategory(c)} style={[s.category, category === c && s.selected]}><Text style={[s.catText, category === c && s.purple]}>{c}</Text></TouchableOpacity>)}</View><Text style={s.section}>3. Complaint Title *</Text><TextInput value={title} onChangeText={setTitle} style={s.input} placeholder="Short title" /><Text style={s.section}>4. Describe Your Issue *</Text><TextInput value={description} onChangeText={setDescription} style={[s.input, s.multiline]} multiline maxLength={500} textAlignVertical="top" placeholder="Tell us what happened..." /><Text style={s.count}>{description.length}/500</Text><Text style={s.section}>5. Supporting Photos</Text><Text style={s.meta}>Optional · Photo attachment UI can be connected to Expo Image Picker next.</Text><TouchableOpacity style={s.submit} onPress={submit}><Ionicons name="paper-plane-outline" color="#fff" /><Text style={s.submitText}>Submit Complaint</Text></TouchableOpacity></ScrollView><BottomTabBar navigation={navigation} active="Profile" cartCount={0} /></View>
}
const s = StyleSheet.create({ root: { flex: 1, backgroundColor: '#F4F0F7' }, header: { paddingTop: 48, paddingHorizontal: 15, paddingBottom: 13, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 12 }, head: { fontSize: 17, fontWeight: '900', color: colors.ink, flex: 1 }, save: { fontSize: 10, color: '#6A2BC1', fontWeight: '800' }, pad: { padding: 14 }, intro: { flexDirection: 'row', gap: 10, backgroundColor: '#EEE4FF', padding: 13, borderRadius: 12 }, bold: { fontSize: 12, fontWeight: '900', color: colors.ink }, meta: { fontSize: 10, color: colors.muted, lineHeight: 15, marginTop: 3 }, section: { fontSize: 12, fontWeight: '900', color: colors.ink, marginTop: 17, marginBottom: 9 }, order: { padding: 13, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E8DDF1' }, categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, category: { width: '48%', padding: 11, backgroundColor: '#fff', borderRadius: 10, borderWidth: 1, borderColor: '#E9E0EF' }, selected: { backgroundColor: '#EEE4FF', borderColor: '#B895E4' }, catText: { fontSize: 10, fontWeight: '700', color: colors.ink }, purple: { color: '#6A2BC1', fontWeight: '900' }, input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8DFEF', borderRadius: 11, padding: 12, fontSize: 12, color: colors.ink }, multiline: { height: 125 }, count: { fontSize: 9, color: colors.muted, textAlign: 'right', marginTop: 3 }, submit: { marginTop: 20, backgroundColor: '#6A2BC1', padding: 15, borderRadius: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }, submitText: { fontSize: 12, fontWeight: '900', color: '#fff' } });
