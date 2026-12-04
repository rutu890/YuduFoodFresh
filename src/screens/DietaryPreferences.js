import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, StatusBar } from 'react-native';
import {
    Leaf,
    Drumstick,
    Egg,
    Sprout,
    Check,
    Plus,
    ChevronLeft,
    Salad,
    ShieldCheck,
    Sparkles,
} from 'lucide-react-native';
import { colors } from '../constants/colors';
const purple = '#008C89';

const types = [
    {
        name: 'Vegetarian',
        desc: 'Plant-based & dairy',
        Icon: Leaf,
    },
    {
        name: 'Non-Vegetarian',
        desc: 'Meat, poultry & seafood',
        Icon: Drumstick,
    },
    {
        name: 'Eggetarian',
        desc: 'Vegetarian with eggs',
        Icon: Egg,
    },
    {
        name: 'Vegan',
        desc: 'Strictly plant-derived',
        Icon: Sprout,
    },
];

const nutrition = ['Gluten-Free', 'Dairy-Free', 'Low-Sugar', 'Low-Sodium', 'High-Protein', 'Keto-Friendly'];
const stylesPref = ['Spicy Food', 'Mild Food', 'Less Oil', 'No Onion', 'No Garlic', 'No Preservatives'];
export default function DietaryPreferences({ navigation, route }) {
    const [food, setFood] = useState(['Vegetarian']); const [nutritionSel, setNutrition] = useState(['Gluten-Free', 'Dairy-Free']); const [style, setStyle] = useState(['Mild Food']);
    const toggle = (setter, arr, v) => setter(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);
    const save = () => { if (!food.length) return Alert.alert('Choose a food type', 'Select at least one food type to personalize recommendations.'); Alert.alert('Preferences saved ✓', 'Your taste profile has been updated.', [{ text: 'Done', onPress: () => navigation?.goBack?.() }]); };
    const chip = (label, selected, onPress) => <Pressable key={label} onPress={onPress} style={[s.chip, selected && s.chipOn]}><Text style={[s.chipText, selected && s.chipTextOn]}>{selected ? '✓  ' : '＋  '}{label}</Text></Pressable>;
    return <View style={s.root}><StatusBar barStyle="dark-content" /><ScrollView contentContainerStyle={s.content}>
        <Pressable onPress={() => navigation?.goBack?.()}><Text style={s.back}>‹  Back</Text></Pressable>
        <View style={s.hero}><Text style={s.badge}>✦ YOUR TASTE PROFILE</Text><Text style={s.title}>Dietary preferences</Text><Text style={s.sub}>A little about your food choices helps us curate meals that feel just right.</Text>
        <View style={s.heroIcon}>
  <Salad size={38} color={colors.orange} />
</View></View>
        <View style={s.warning}><View style={s.warnTitleRow}>
  <ShieldCheck size={16} color={colors.teal} />
  <Text style={s.warnTitle}>Preference note</Text>
</View><Text style={s.warnText}>Preferences personalize recommendations; they are not a guarantee against allergens or cross-contact. Confirm ingredients with the restaurant.</Text></View>
        <Text style={s.heading}>Food type <Text style={s.muted}>Choose one or more</Text></Text>
        <View style={s.typeGrid}>
            {types.map(({ name, desc, Icon }) => (
                <Pressable
                    key={name}
                    onPress={() => toggle(setFood, food, name)}
                    style={[s.typeCard, food.includes(name) && s.typeSelected]}
                >
                    <Icon size={25} color={colors.orange} />

                    <Text style={s.typeName}>{name}</Text>
                    <Text style={s.typeDesc}>{desc}</Text>

                    {food.includes(name) && (
                        <Check
                            size={17}
                            color={colors.teal}
                            style={s.check}
                        />
                    )}
                </Pressable>
            ))}
        </View>
        <Text style={s.heading}>Dietary & nutritional preferences</Text><View style={s.chips}>{nutrition.map(v => chip(v, nutritionSel.includes(v), () => toggle(setNutrition, nutritionSel, v)))}</View>
        <Text style={s.heading}>Cooking style & exclusions</Text><View style={s.chips}>{stylesPref.map(v => chip(v, style.includes(v), () => toggle(setStyle, style, v)))}</View>
        <View style={s.summary}><Text style={s.summaryIcon}>✧</Text><View style={{ flex: 1 }}><Text style={s.summaryTitle}>Curated taste profile</Text><Text style={s.summaryText}>We'll prioritize restaurants and dishes matching your selections.</Text></View></View>
        <Pressable style={s.cta} onPress={save}><Text style={s.ctaText}>Save Preferences  ✓</Text></Pressable><Text style={s.footer}>You can update these choices anytime from your profile.</Text>
    </ScrollView></View>;
}
const s = StyleSheet.create({ root: { flex: 1, backgroundColor: '#d2eceb' }, content: { padding: 20, paddingTop: PlatformSafeTop(), paddingBottom: 34 }, back: { color: purple, fontWeight: '800', marginBottom: 16 }, hero: { backgroundColor: '#d2eceb', padding: 20, borderRadius: 24, marginBottom: 18 }, badge: { fontSize: 10, color: purple, fontWeight: '900', letterSpacing: 1 }, title: { fontSize: 25, fontWeight: '900', color: '#261936', marginTop: 9 }, sub: { fontSize: 12, color: '#6D607A', lineHeight: 18, marginTop: 6, maxWidth: '80%' }, heroIcon: {
  position: 'absolute',
  right: 15,
  bottom: 17,
},
warnTitleRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 7,
  marginBottom: 5,
},
warnTitleRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 7,
  marginBottom: 5,
},
 warning: { backgroundColor: '#FFF4E8', borderRadius: 15, padding: 14, marginBottom: 22 }, warnTitle: { fontWeight: '800', color: '#8B5418', fontSize: 12, marginBottom: 5 }, warnText: { fontSize: 11, color: '#8B653C', lineHeight: 16 }, heading: { fontSize: 16, fontWeight: '900', color: '#30233E', marginBottom: 12, marginTop: 5 }, muted: { fontSize: 10, fontWeight: '400', color: '#9B8DA8' }, typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 22 }, typeCard: { width: '48%', flexGrow: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E9E0F3', borderRadius: 17, padding: 14, minHeight: 112 }, typeSelected: { borderColor: purple, backgroundColor: '#F6F0FF' }, typeEmoji: { fontSize: 21 }, typeName: { fontSize: 13, fontWeight: '900', color: '#382849', marginTop: 7 }, typeDesc: { fontSize: 10, color: '#8B7F98', marginTop: 4 }, check: { position: 'absolute', right: 11, top: 11, color: purple, fontWeight: '900' }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 22 }, chip: { borderWidth: 1, borderColor: '#E6DDF0', backgroundColor: '#FFF', paddingHorizontal: 13, paddingVertical: 10, borderRadius: 22 }, chipOn: { backgroundColor: purple, borderColor: purple }, chipText: { fontSize: 11, color: '#5E506D', fontWeight: '700' }, chipTextOn: { color: '#FFF' }, summary: { backgroundColor: '#F1E8FF', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 }, summaryIcon: { fontSize: 24, color: purple }, summaryTitle: { fontSize: 12, fontWeight: '900', color: '#3A2754' }, summaryText: { fontSize: 10, color: '#75638D', lineHeight: 15, marginTop: 3 }, cta: { backgroundColor: purple, borderRadius: 16, padding: 16, alignItems: 'center' }, ctaText: { color: '#FFF', fontWeight: '900' }, footer: { fontSize: 10, color: '#9B8EA5', textAlign: 'center', marginTop: 12 } });
function PlatformSafeTop() { return 48; }
