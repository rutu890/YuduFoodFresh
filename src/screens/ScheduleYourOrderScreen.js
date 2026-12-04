import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, TextInput,
  Alert, StatusBar, Platform,
} from 'react-native';

const PURPLE = '#008C89';
const LIGHT = '#F6F0FF';
const dates = [
  { label: 'Today', sub: 'Today', key: 'today' },
  { label: 'Tomorrow', sub: 'Tomorrow', key: 'tomorrow' },
  { label: 'Custom', sub: 'Pick date', key: 'custom' },
];
const slots = ['06:30 PM – 07:00 PM', '07:00 PM – 07:30 PM', '07:30 PM – 08:00 PM', '08:00 PM – 08:30 PM'];

export default function ScheduleYourOrderScreen({ navigation, route }) {
  const [date, setDate] = useState('tomorrow');
  const [customDate, setCustomDate] = useState('');
  const [slot, setSlot] = useState(slots[1]);
  const [address, setAddress] = useState(route?.params?.address || 'Flat 402, Green Glen Apartments, Hyderabad');
  const [instructions, setInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const canSubmit = useMemo(() => !!slot && address.trim().length >= 8 && (date !== 'custom' || /^\d{4}-\d{2}-\d{2}$/.test(customDate)), [slot,address,date,customDate]);

  const confirm = () => {
    if (!address.trim()) return Alert.alert('Address required', 'Please enter your delivery address.');
    if (address.trim().length < 8) return Alert.alert('Check address', 'Please enter a complete delivery address.');
    if (date === 'custom' && !/^\d{4}-\d{2}-\d{2}$/.test(customDate)) return Alert.alert('Date required', 'Enter custom date in YYYY-MM-DD format.');
    if (!slot) return Alert.alert('Time slot required', 'Choose an available delivery window.');
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      Alert.alert('Order scheduled 🎉', `${date === 'custom' ? customDate : date === 'today' ? 'Today' : 'Tomorrow'}\n${slot}\n\nYour selected slot is ready. Connect your checkout API to finalize booking.`);
      navigation?.goBack?.();
    }, 450);
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => navigation?.goBack?.()} style={s.back}><Text style={s.backText}>‹  Back</Text></Pressable>
        <View style={s.hero}>
          <Text style={s.eyebrow}>YUDU • DELIVERY PLANNER</Text>
          <Text style={s.title}>Schedule your order</Text>
          <Text style={s.subtitle}>Choose a time that works for you. We'll plan the delivery around it.</Text>
          <View style={s.heroIcon}><Text style={{fontSize:30}}>🛵</Text><Text style={s.spark}>✦</Text></View>
        </View>

        <Text style={s.section}>Select date</Text>
        <View style={s.dateRow}>
          {dates.map(d => <Pressable key={d.key} onPress={() => setDate(d.key)} style={[s.dateCard,date===d.key&&s.selected]}><Text style={[s.dateLabel,date===d.key&&s.white]}>{d.label}</Text><Text style={[s.dateSub,date===d.key&&s.white]}>{d.sub}</Text>{date===d.key&&<Text style={s.check}>✓</Text>}</Pressable>)}
        </View>
        {date==='custom' && <TextInput value={customDate} onChangeText={setCustomDate} placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" style={s.input} />}
        <View style={s.sectionRow}><Text style={s.section}>Select time window</Text><Text style={s.smallTag}>IST • UTC+5:30</Text></View>
        <View style={s.slotGrid}>
          {slots.map((item,i)=><Pressable key={item} onPress={()=>setSlot(item)} style={[s.slot,slot===item&&s.slotSelected]}><Text style={[s.slotTime,slot===item&&s.white]}>{item}</Text><Text style={[s.slotStatus,slot===item&&s.white]}>{i===1?'Peak freshness':'Available'}</Text>{slot===item&&<Text style={s.slotCheck}>✓</Text>}</Pressable>)}
        </View>
        <View style={s.addressCard}>
          <View style={s.sectionRow}><Text style={s.section}>Delivery address</Text><Text style={s.link} onPress={()=>navigation?.navigate?.('ManageAddresses')}>Change</Text></View>
          <Text style={s.addressIcon}>⌂</Text>
          <TextInput value={address} onChangeText={setAddress} multiline style={s.addressInput} placeholder="Enter full delivery address" />
          <Text style={s.hint}>Include house/flat, street, locality and city.</Text>
        </View>
        <Text style={s.section}>Delivery instructions <Text style={s.optional}>(optional)</Text></Text>
        <TextInput value={instructions} onChangeText={setInstructions} style={[s.input,s.instructions]} placeholder="Doorbell, landmark or special instructions" multiline maxLength={180}/>
        <View style={s.notice}><Text style={s.noticeIcon}>✦</Text><Text style={s.noticeText}>We'll notify you when your scheduled order is confirmed and before dispatch.</Text></View>
        <Pressable onPress={confirm} disabled={!canSubmit||submitting} style={[s.cta,(!canSubmit||submitting)&&s.disabled]}><Text style={s.ctaText}>{submitting?'Confirming…':'Confirm & Schedule Order  →'}</Text></Pressable>
        <Text style={s.footer}>🔒 Your delivery details are kept secure.</Text>
      </ScrollView>
    </View>
  );
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:'#FBFAFE'},content:{padding:20,paddingTop:Platform.OS==='android'?18:52,paddingBottom:36},
 back:{marginBottom:14},backText:{color:PURPLE,fontWeight:'700',fontSize:15},
 hero:{backgroundColor:'#d2eceb',borderRadius:24,padding:20,marginBottom:24,overflow:'hidden'},eyebrow:{fontSize:10,letterSpacing:1.4,color:PURPLE,fontWeight:'800'},title:{fontSize:26,fontWeight:'900',color:'#211735',marginTop:8},subtitle:{fontSize:13,color:'#6C627A',lineHeight:19,marginTop:6,maxWidth:'78%'},heroIcon:{position:'absolute',right:18,bottom:18,backgroundColor:'#FFF',width:62,height:62,borderRadius:22,alignItems:'center',justifyContent:'center'},spark:{position:'absolute',right:5,top:2,color:'#F2A900'},
 section:{fontSize:16,fontWeight:'800',color:'#292137',marginBottom:12},sectionRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:12},smallTag:{fontSize:10,color:'#8A7D9D'},dateRow:{flexDirection:'row',gap:9,marginBottom:22},dateCard:{flex:1,minHeight:78,borderWidth:1,borderColor:'#E7DDF5',borderRadius:16,padding:12,backgroundColor:'#FFF',justifyContent:'center'},selected:{backgroundColor:PURPLE,borderColor:PURPLE},dateLabel:{fontSize:13,fontWeight:'800',color:'#342743'},dateSub:{fontSize:11,color:'#8C819A',marginTop:4},white:{color:'#FFF'},check:{position:'absolute',right:9,top:8,color:'#FFF',fontWeight:'900'},
 input:{backgroundColor:'#FFF',borderWidth:1,borderColor:'#E8E0F0',borderRadius:14,padding:14,fontSize:14,color:'#2B2138',marginBottom:20},slotGrid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginBottom:22},slot:{width:'48%',flexGrow:1,backgroundColor:'#FFF',borderWidth:1,borderColor:'#E8E0F0',borderRadius:15,padding:13,minHeight:74,justifyContent:'center'},slotSelected:{backgroundColor:PURPLE,borderColor:PURPLE},slotTime:{fontSize:12,fontWeight:'800',color:'#342743'},slotStatus:{fontSize:10,color:'#8B7D9C',marginTop:7},slotCheck:{position:'absolute',right:9,top:8,color:'#FFF'},
 addressCard:{backgroundColor:'#FFF',borderRadius:18,padding:16,borderWidth:1,borderColor:'#EEE6F7',marginBottom:22},link:{color:PURPLE,fontWeight:'800',fontSize:12},addressIcon:{fontSize:20,color:PURPLE},addressInput:{fontSize:13,color:'#3C304A',padding:0,minHeight:48},hint:{fontSize:10,color:'#93869F',marginTop:6},optional:{fontSize:11,fontWeight:'400',color:'#91859C'},instructions:{minHeight:76,textAlignVertical:'top'},notice:{backgroundColor:'#d2eceb',borderRadius:14,padding:13,flexDirection:'row',alignItems:'center',marginBottom:18},noticeIcon:{color:PURPLE,fontSize:18,marginRight:10},noticeText:{flex:1,fontSize:11,color:'#5F4D78',lineHeight:16},cta:{backgroundColor:PURPLE,borderRadius:16,padding:17,alignItems:'center'},disabled:{opacity:.48},ctaText:{color:'#FFF',fontWeight:'900',fontSize:14},footer:{textAlign:'center',fontSize:10,color:'#9A8EA5',marginTop:12}
});
