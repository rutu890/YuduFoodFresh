import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, StatusBar } from 'react-native';
import { colors } from '../constants/colors';
const purple='#008C89';
import {
  Nut,
  Milk,
  Egg,
  Bean,
  Wheat,
  Fish,
  Shell,
  CircleDot,
  ShieldCheck,
  ClipboardList,
  AlertTriangle,
  Check,
  Plus,
} from 'lucide-react-native';

const allergens = [
  { name: 'Peanuts', Icon: Nut },
  { name: 'Tree Nuts', Icon: Nut },
  { name: 'Milk / Dairy', Icon: Milk },
  { name: 'Eggs', Icon: Egg },
  { name: 'Soy', Icon: Bean },
  { name: 'Wheat', Icon: Wheat },
  { name: 'Gluten', Icon: Wheat },
  { name: 'Fish', Icon: Fish },
  { name: 'Shellfish', Icon: Shell },
  { name: 'Sesame', Icon: CircleDot },
];

export default function AllergenInformation({navigation}) {
 const [selected,setSelected]=useState(['Peanuts','Tree Nuts','Wheat','Shellfish']);
 const toggle=v=>setSelected(prev=>prev.includes(v)?prev.filter(x=>x!==v):[...prev,v]);
 const save=()=>Alert.alert('Allergen profile saved ✓',`${selected.length} allergen${selected.length===1?'':'s'} marked for avoidance. Please verify directly with each restaurant due to possible cross-contact.`,[{text:'Done',onPress:()=>navigation?.goBack?.()}]);
 return <View style={s.root}><StatusBar barStyle="dark-content"/><ScrollView contentContainerStyle={s.content}>
 <Pressable onPress={()=>navigation?.goBack?.()}><Text style={s.back}>‹  Back</Text></Pressable>
 <View style={s.hero}><Text style={s.badge}>🛡️ FOOD SAFETY PROFILE</Text><Text style={s.title}>Allergen information</Text><Text style={s.sub}>Select ingredients you need to avoid. We'll surface safety badges where available.</Text><Text style={s.emoji}>🧾</Text></View>
 <View style={s.alert}><Text style={s.alertTitle}>⚠ Safety & medical notice</Text><Text style={s.alertText}>YUDU displays ingredient information provided by restaurants. Shared kitchens and cooking surfaces may cause cross-contact. For severe allergies, always contact the restaurant directly before ordering.</Text></View>
 <View style={s.row}><Text style={s.heading}>Allergens you want to avoid</Text><Text style={s.count}>{selected.length} selected</Text></View>
 <Text style={s.helper}>Tap an ingredient to add or remove it from your avoidance profile.</Text>
 <View style={s.grid}>
   {allergens.map(({ name, Icon }) => {
  const active = selected.includes(name);

  return (
    <Pressable
      key={name}
      onPress={() => toggle(name)}
      style={[s.item, active && s.itemOn]}
    >
      <Icon
        size={21}
        color={active ? colors.orangeDeep : colors.muted}
      />

      <Text style={[s.itemName, active && s.itemNameOn]}>
        {name}
      </Text>

      <View style={[s.circle, active && s.circleOn]}>
        {active ? (
          <Check size={13} color={colors.white} />
        ) : (
          <Plus size={13} color={colors.muted} />
        )}
      </View>
    </Pressable>
  );
})}
    </View>
 <View style={s.preview}><Text style={s.previewTitle}>Profile preview <Text style={s.live}>LIVE</Text></Text><Text style={s.previewText}>{selected.length?`Avoidance flags: ${selected.join(', ')}.`:'No allergens selected.'}</Text><Text style={s.previewNote}>Restaurant badges are informational and cannot guarantee allergen-free preparation.</Text></View>
 <Pressable onPress={save} style={s.cta}><Text style={s.ctaText}>Save Allergen Profile  ✓</Text></Pressable><Text style={s.footer}>For emergencies or severe allergies, rely on medical advice and direct restaurant confirmation.</Text>
 </ScrollView></View>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#d2eceb'},content:{padding:20,paddingTop:48,paddingBottom:36},back:{color:purple,fontWeight:'800',marginBottom:16},hero:{backgroundColor:'#d2eceb',borderRadius:24,padding:20,marginBottom:18},badge:{fontSize:10,color:purple,fontWeight:'900',letterSpacing:1},title:{fontSize:25,fontWeight:'900',color:'#261936',marginTop:9},sub:{fontSize:12,color:'#6D607A',lineHeight:18,marginTop:6,maxWidth:'80%'},emoji:{position:'absolute',right:15,bottom:18,fontSize:39},alert:{backgroundColor:'#FFF0F1',borderRadius:16,padding:15,marginBottom:22,borderWidth:1,borderColor:'#FFE0E2'},alertTitle:{fontSize:12,fontWeight:'900',color:'#9A2635',marginBottom:6},alertText:{fontSize:11,color:'#8C3C47',lineHeight:16},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},heading:{fontSize:16,fontWeight:'900',color:'#30233E',marginBottom:8},count:{backgroundColor:purple,color:'#FFF',fontSize:10,fontWeight:'800',paddingHorizontal:10,paddingVertical:6,borderRadius:15},helper:{fontSize:11,color:'#8B7F98',lineHeight:16,marginBottom:14},grid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginBottom:22},item:{width:'48%',flexGrow:1,backgroundColor:'#FFF',borderWidth:1,borderColor:'#E8E0F0',borderRadius:15,padding:13,flexDirection:'row',alignItems:'center',minHeight:58},itemOn:{backgroundColor:'#F4ECFF',borderColor:purple},itemEmoji:{fontSize:18,marginRight:9},itemName:{flex:1,fontSize:12,fontWeight:'700',color:'#4C3E5B'},itemNameOn:{color:'#49208D'},circle:{width:20,height:20,borderRadius:10,borderWidth:1,borderColor:'#D9CBE9',alignItems:'center',justifyContent:'center'},circleOn:{backgroundColor:purple,borderColor:purple},preview:{backgroundColor:'#F1E8FF',borderRadius:16,padding:15,marginBottom:18},previewTitle:{fontSize:12,fontWeight:'900',color:'#3A2754'},live:{fontSize:9,color:purple},previewText:{fontSize:11,color:'#66517E',marginTop:8,lineHeight:16},previewNote:{fontSize:10,color:'#8A7A9D',marginTop:7,lineHeight:15},cta:{backgroundColor:purple,borderRadius:16,padding:16,alignItems:'center'},ctaText:{color:'#FFF',fontWeight:'900'},footer:{fontSize:10,color:'#9B8EA5',textAlign:'center',marginTop:12}});
