import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../components/AppHeader';
import { useShop } from '../context/ShopContext';
import { colors } from '../constants/colors';
import BottomTabBar from '../components/BottomTabBar';
import { restaurants, menuItems } from '../data/catalog';
import { topOffers, bestSellers } from '../data/homeHighlights';

export default function FavoritesScreen({ navigation }) {
  const { favorites, toggleFavorite, addToCart } = useShop();
  const [tab, setTab] = useState('Restaurants');
  const savedRestaurants = useMemo(() => {
    const regularRestaurants = restaurants
      .filter((item) => favorites.includes(item.id))
      .map((item) => ({
        ...item,
        favoriteType: 'restaurant',
      }));

    const savedOffers = topOffers
      .filter((item) => favorites.includes(item.id))
      .map((item) => ({
        ...item,
        favoriteType: 'offer',
        cuisine: item.subtitle,
        distance: item.time,
      }));

    const savedBestSellers = bestSellers
      .filter((item) => favorites.includes(item.id))
      .map((item) => ({
        ...item,
        favoriteType: 'bestSeller',
        cuisine: item.cuisine,
        distance: item.distance,
      }));

    return [
      ...regularRestaurants,
      ...savedOffers,
      ...savedBestSellers,
    ];
  }, [favorites]);

  const savedFoods = useMemo(
    () => menuItems.filter((item) => favorites.includes(item.id)),
    [favorites]
  );


  return <View style={styles.screen}>
    <AppHeader title="Favorites" subtitle={`${savedRestaurants.length} restaurants · ${savedFoods.length} dishes saved`} navigation={navigation} rightIcon="search-outline" />
    <View style={styles.tabs}>{['Restaurants', 'Food Items'].map(t => <TouchableOpacity key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabActive]}><Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text></TouchableOpacity>)}</View>
    <ScrollView contentContainerStyle={styles.content}>
      {tab === 'Restaurants' ? <>
        <Text style={styles.section}>Favorite Restaurants</Text>
        {savedRestaurants.map(r => (
          <View key={r.id} style={styles.restaurant}>
            <TouchableOpacity
              style={styles.restaurantContent}
              activeOpacity={0.8}

              onPress={() => {
                if (r.favoriteType === 'offer') {
                  navigation.navigate('Offers');
                } else if (r.favoriteType === 'bestSeller') {
                  navigation.navigate('Restaurants', {
                    category: r.category,
                  });
                } else {
                  navigation.navigate('RestaurantDetails', {
                    restaurantId: r.id,
                  });
                }
              }}

            >
              <Image source={{ uri: r.image }} style={styles.image} />

              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{r.name}</Text>
                <Text style={styles.muted}>
                  {r.cuisine} · {r.distance}
                </Text>
                <Text style={styles.rating}>
                  ★ {r.rating} · {r.time}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => toggleFavorite(r.id)}
              activeOpacity={0.7}
            >
              <Ionicons name="heart" color={colors.watermelon} size={22} />
            </TouchableOpacity>
          </View>
        ))}
      </> : <>
        <Text style={styles.section}>Quick Order</Text>
        <View style={styles.foodGrid}>{savedFoods.map(item => (
          <View key={item.id} style={styles.foodCard}>
            <Image
              source={{ uri: item.image }}
              style={styles.foodImage}
            />

            <TouchableOpacity
              style={styles.foodFavorite}
              onPress={() => toggleFavorite(item.id)}
              activeOpacity={0.7}
            >
              <Ionicons
                name="heart"
                size={17}
                color={colors.watermelon}
              />
            </TouchableOpacity>

            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.muted}>{item.restaurant}</Text>

            <View style={styles.foodBottom}>
              <Text style={styles.price}>₹{item.price}</Text>

              <TouchableOpacity
                style={styles.add}
                onPress={() =>
                  addToCart({
                    ...item,
                    portion: 'Regular',
                    extras: [],
                  })
                }
              >
                <Ionicons name="add" size={18} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        ))}</View>
      </>}
      {tab === 'Restaurants' && savedRestaurants.length === 0 && (
        <Text style={styles.empty}>
          No favourite restaurants yet. Tap the heart on a restaurant to save it.
        </Text>
      )}

      {tab === 'Food Items' && savedFoods.length === 0 && (
        <Text style={styles.empty}>
          No favourite dishes yet. Tap the heart on a dish to save it here.
        </Text>
      )}
    </ScrollView>
    <BottomTabBar
      navigation={navigation}
      active="Favorites"
    />
  </View>;
}
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.cream,
    paddingTop: 42,
  },

  tab: {
    flex: 1,
    padding: 11,
    alignItems: 'center',
    borderRadius: 14,
  },

  tabs: {
    flexDirection: 'row',
    marginHorizontal: 18,
    backgroundColor: colors.soft,
    borderRadius: 17,
    padding: 4,
  },

  tabActive: {
    backgroundColor: colors.orange,
  },

  tabText: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: '800',
  },

  tabTextActive: {
    color: colors.white,
  },
  content: { padding: 17 }, section: { fontSize: 14, fontWeight: '900', color: colors.ink, marginBottom: 12 },
  restaurant: { backgroundColor: '#fff', padding: 11, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 10 }, image: { width: 58, height: 58, borderRadius: 13, backgroundColor: '#eee' }, name: { fontSize: 11, fontWeight: '900', color: colors.ink }, muted: { fontSize: 9, color: colors.muted, marginTop: 4 }, rating: { fontSize: 10, color: '#D99018', fontWeight: '800', marginTop: 5 }, foodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, foodCard: {
    width: '48%',
    backgroundColor: colors.white,
    padding: 9,
    borderRadius: 16,
    position: 'relative',
  }, foodImage: { width: '100%', height: 105, borderRadius: 12, backgroundColor: '#eee', marginBottom: 8 }, foodBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }, price: { fontSize: 12, fontWeight: '900', color: colors.ink }, add: { width: 28, height: 28, borderRadius: 15, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' }, empty: { textAlign: 'center', color: colors.muted, padding: 25 }, foodFavorite: {
    position: 'absolute',
    top: 15,
    right: 15,
    zIndex: 2,
    width: 30,
    height: 30,
    borderRadius: 16,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  }, restaurantContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
},
);
