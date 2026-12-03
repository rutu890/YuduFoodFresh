import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {colors} from '../constants/colors';
import {useShop} from '../context/ShopContext';
import BottomTabBar from '../components/BottomTabBar';
const demo=[{id:'CMP-2024-8841',title:'2x Garlic Breads & 1x Diet Coke missing',restaurant:'The Italian Corner',order:'YD-89241',status:'In Progress',category:'Missing Items',timeline:[['Complaint Submitted','Ticket routed to priority resolution team','1:45 PM'],['Under Review by YUDU Agent','Assigned to Specialist Sarah M.','1:50 PM'],['Contacting Restaurant Partner','Kitchen manager contacted to verify packing logs','2:05 PM'],['Resolution & Refund Decision','Direct credit or replacement delivery approval','Est. 2:45 PM']]},{id:'CMP-2024-8190',title:'Pizza was arrived cold',restaurant:'Pizza Planet',order:'YD-81920',status:'Resolved',category:'Food Quality',refund:'₹12.50 Refunded'}];
export default function TrackRequestsScreen({navigation}){const {requests=[]}=useShop();
const all = requests.length ? requests : demo;
const active=all[0];return <View style={s.root}><View style={s.header}><TouchableOpacity onPress={()=>navigation.goBack()}><Ionicons name="arrow-back" size={20}/></TouchableOpacity><View><Text style={s.title}>Track Requests</Text><Text style={s.sub}>Live updates & resolutions</Text></View></View><ScrollView contentContainerStyle={s.pad}><View style={s.tabs}><Text style={s.tab}>Complaints {all.length}</Text><Text style={s.tab}>Refunds 1</Text></View>{active&&<View style={s.card}><View style={s.row}><Text style={s.meta}>#{active.id}</Text><Text style={s.status}>{active.status}</Text></View><Text style={s.issue}>{active.title}</Text><Text style={s.meta}>{active.restaurant} · Order #{active.order||'—'}</Text><View style={s.line}/><Text style={s.label}>RESOLUTION TIMELINE</Text>{(active.timeline||demo[0].timeline).map((t,i)=><View style={s.timeline} key={i}><View style={s.dot}/><View style={{flex:1}}><View style={s.row}><Text style={s.bold}>{t[0]}</Text><Text style={s.meta}>{t[2]}</Text></View><Text style={s.meta}>{t[1]}</Text></View></View>)}<View style={s.actions}><TouchableOpacity style={s.secondary} 
onPress={() =>
  Alert.alert(
    active.title,
    `Complaint ID: ${active.id}\nOrder: ${active.order}\nStatus: ${active.status}\nCategory: ${active.category}`
  )
}
>
    <Text style={s.purple}>View Details</Text></TouchableOpacity><TouchableOpacity style={s.primary} onPress={()=>navigation.navigate('HelpCenter')}><Text style={s.white}>▣ Continue Chat</Text></TouchableOpacity></View></View>}{all.slice(1).map(x=><View style={s.card} key={x.id}><Text style={s.meta}>{x.id} · {x.status}</Text><Text style={s.bold}>{x.title}</Text><Text style={s.meta}>{x.restaurant} · {x.refund||x.category}</Text></View>)}<TouchableOpacity style={s.raise} onPress={()=>navigation.navigate('RaiseComplaint')}><Text style={s.purple}>＋ Raise Another Complaint</Text></TouchableOpacity></ScrollView><BottomTabBar navigation={navigation} active="Profile" cartCount={0}/></View>}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#F4F0F7'},header:{paddingTop:48,paddingHorizontal:16,paddingBottom:13,backgroundColor:'#fff',flexDirection:'row',gap:13,alignItems:'center'},title:{fontSize:18,fontWeight:'900',color:colors.ink},sub:{fontSize:10,color:colors.muted},pad:{padding:14},tabs:{flexDirection:'row',justifyContent:'space-around',backgroundColor:'#EDE5F8',padding:13,borderRadius:12,marginBottom:12},tab:{fontSize:11,fontWeight:'800',color:'#6A2BC1'},card:{backgroundColor:'#fff',padding:15,borderRadius:16,marginBottom:12,borderWidth:1,borderColor:'#E7DDF1'},row:{flexDirection:'row',justifyContent:'space-between',gap:8,alignItems:'center'},meta:{fontSize:10,color:colors.muted,marginVertical:3},status:{fontSize:10,fontWeight:'900',color:'#6A2BC1',backgroundColor:'#EEE4FF',padding:5,borderRadius:7},issue:{fontSize:14,fontWeight:'900',color:colors.ink,marginVertical:8},line:{height:1,backgroundColor:'#EEE8F1',marginVertical:12},label:{fontSize:9,fontWeight:'900',color:colors.muted,marginBottom:12},timeline:{flexDirection:'row',gap:9,marginBottom:14},dot:{width:11,height:11,borderRadius:6,backgroundColor:'#6A2BC1',marginTop:3},bold:{fontSize:11,fontWeight:'800',color:colors.ink,flex:1},actions:{flexDirection:'row',gap:8,marginTop:5},secondary:{flex:1,backgroundColor:'#F1E8FC',padding:12,borderRadius:10,alignItems:'center'},primary:{flex:1,backgroundColor:'#6A2BC1',padding:12,borderRadius:10,alignItems:'center'},purple:{color:'#6A2BC1',fontWeight:'900',fontSize:11},white:{color:'#fff',fontWeight:'900',fontSize:11},raise:{padding:14,alignItems:'center',backgroundColor:'#EEE4FF',borderRadius:12}});
