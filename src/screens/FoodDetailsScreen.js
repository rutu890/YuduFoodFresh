
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { menuItems } from '../data/catalog';
import { useShop } from '../context/ShopContext';
import { colors } from '../constants/colors';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function FoodDetailsScreen({ route, navigation }) {
  const { foodId } = route.params;

  const item = useMemo(
    () => menuItems.find(food => food.id === foodId),
    [foodId]
  );

  const { addToCart, favorites, toggleFavorite } = useShop();

  const [activeImage, setActiveImage] = useState(0);

  if (!item) {
    return (
      <View style={styles.screen}>
        <Text>Food item not found.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Uses 2–3 images when available; falls back to the existing image.
  const images =
    item.images?.length > 0
      ? item.images.slice(0, 3)
      : [item.image];

  const handleAdd = () => {
    addToCart({
      ...item,
      portion: 'Regular',
      extras: [],
    });
  };

  const isFavorite = favorites.includes(item.id);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Food image gallery */}
        <View style={styles.gallery}>
          <FlatList
            data={images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, index) => `${item.id}-${index}`}
            onMomentumScrollEnd={event => {
              const index = Math.round(
                event.nativeEvent.contentOffset.x / SCREEN_WIDTH
              );
              setActiveImage(index);
            }}
            renderItem={({ item: image }) => (
              <Image
                source={{ uri: image }}
                style={styles.heroImage}
                resizeMode="cover"
              />
            )}
          />

          <TouchableOpacity
            style={[styles.circleButton, styles.backButton]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="close" size={25} color={colors.ink} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.circleButton, styles.favoriteButton]}
            onPress={() => toggleFavorite(item.id)}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={23}
              color={colors.orange}
            />
          </TouchableOpacity>

          {/* Image indicators */}
          {images.length > 1 && (
            <View style={styles.dots}>
              {images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    activeImage === index && styles.activeDot,
                  ]}
                />
              ))}
            </View>
          )}

          <View style={styles.imageCount}>
            <Text style={styles.imageCountText}>
              {activeImage + 1}/{images.length}
            </Text>
          </View>
        </View>

        {/* Food information */}
        <View style={styles.content}>
          <View style={styles.nameRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.tagRow}>
                <Ionicons
                  name="flame-outline"
                  size={15}
                  color={colors.orange}
                />
                <Text style={styles.bestseller}>Bestseller</Text>
              </View>

              <Text style={styles.foodName}>{item.name}</Text>
            </View>

            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAdd}
              activeOpacity={0.8}
            >
              <Text style={styles.addText}>ADD</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.customisable}>Customisable</Text>

          <Text style={styles.price}>₹{item.price}</Text>

          <View style={styles.rating}>
            <Ionicons name="star" size={12} color="#FFFFFF" />
            <Text style={styles.ratingText}>
              {item.rating || '4.5'} (5)
            </Text>
          </View>

          <Text style={styles.description}>
            {item.description}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>About this dish</Text>
          <Text style={styles.aboutText}>
            Freshly prepared using quality ingredients and delicious
            flavours. Enjoy this dish freshly made by the restaurant.
          </Text>

          <View style={{ height: 35 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  gallery: {
    height: 340,
    position: 'relative',
    backgroundColor: colors.soft,
  },
  heroImage: {
    width: SCREEN_WIDTH,
    height: 340,
  },
  circleButton: {
    position: 'absolute',
    top: 45,
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  backButton: {
    left: 16,
  },
  favoriteButton: {
    right: 16,
  },
  dots: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.65)',
  },
  activeDot: {
    width: 20,
    backgroundColor: colors.white,
  },
  imageCount: {
    position: 'absolute',
    bottom: 12,
    right: 15,
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 12,
  },
  imageCountText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '800',
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 5,
  },
  bestseller: {
    color: colors.orange,
    fontSize: 12,
    fontWeight: '800',
  },
  foodName: {
    color: colors.ink,
    fontSize: 19,
    fontWeight: '900',
  },
  addButton: {
    width: 120,
    height: 43,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    color: colors.teal,
    fontSize: 16,
    fontWeight: '900',
  },
  customisable: {
    color: colors.muted,
    fontSize: 11,
    textAlign: 'right',
    marginTop: 4,
  },
  price: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '900',
    marginTop: 10,
  },
  rating: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.teal,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 5,
    marginTop: 9,
  },
  ratingText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '800',
  },
  description: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.ink,
  },
  aboutText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
  },
});
