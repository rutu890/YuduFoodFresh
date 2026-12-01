
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
} from 'react';
import Reanimated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withRepeat,
  withDelay,
  withTiming,
  cancelAnimation,
  FadeInDown,
} from 'react-native-reanimated';
import { useShop } from '../context/ShopContext';
import {
  restaurants,
  menuItems,
} from '../data/catalog';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Animated,
  FlatList,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FoodImage from '../components/FoodImage';
import FilterModal from '../components/FilterModal';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../constants/colors';
import BottomTabBar from '../components/BottomTabBar';
import { useFocusEffect } from '@react-navigation/native';
import { getActiveAddress } from '../utils/addressStorage';


const foodImages = {
  biryani:
    'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=500',

  pizza: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=700',
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700',
  dosa: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700',
  curry: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=700',
};

const categories = [
  { name: 'Biryani', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=700' },
  { name: 'Pizza', image: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=300' },
  { name: 'Burgers', image: foodImages.burger },
  { name: 'Dosa', image: foodImages.dosa },
  { name: 'Curries', image: foodImages.curry },
  { name: 'Desserts', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=300' },
];

// const restaurants = [
//   {
//     id: '1',
//     name: 'Nizam Dum House',
//     cuisine: 'Biryani · Mughlai',
//     price: '₹350 for two',
//     rating: '4.5',
//     time: '30–35 min',
//     offer: '50% OFF',
//     image: foodImages.biryani,
//   },
//   {
//     id: '2',
//     name: 'Fire & Crust',
//     cuisine: 'Pizza · Italian',
//     price: '₹450 for two',
//     rating: '4.4',
//     time: '25–30 min',
//     offer: '20% OFF',
//     image: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=700',
//   },
// ];

const trending = [
  {
    id: '1',
    name: 'Dum Biryani',
    restaurant: 'Nizam Dum House',
    price: '₹329',
    image: foodImages.biryani,
  },
  {
    id: '2',
    name: 'Masala Dosa',
    restaurant: 'Tiffin Tales',
    price: '₹119',
    image: foodImages.dosa,
  },
];


const topOffers = [
  {
    id: 'offer-1',
    name: 'Starbucks Coffee',
    subtitle: 'Beverages',
    rating: '4.5',
    time: '15–20 min',
    offer: '₹150 OFF',
    condition: 'ABOVE ₹299',
    image: 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=500',
  },
  {
    id: 'offer-2',
    name: 'Patel’s Gulshan',
    subtitle: 'North Indian',
    rating: '3.8',
    time: '25–30 min',
    offer: '₹140 OFF',
    condition: 'ABOVE ₹199',
    image: foodImages.biryani,
  },
  {
    id: 'offer-3',
    name: 'Pizza Hut',
    subtitle: 'Pizzas',
    rating: '4.0',
    time: '20–25 min',
    offer: '60% OFF',
    condition: 'UPTO ₹110',
    image: foodImages.pizza,
  },
];

const bestSellers = [
  {
    id: 'seller-1',
    name: 'Burger King',
    restaurant: 'Cidco',
    cuisine: 'Burgers, American',
    rating: '4.1',
    reviews: '8.0K+',
    time: '30–35 mins',
    distance: '5.0 km',
    tag: 'ITEMS AT ₹49',
    image: foodImages.burger,
    category: 'Burgers',
  },
  {
    id: 'seller-2',
    name: 'Behrouz Biryani',
    restaurant: 'Cidco',
    cuisine: 'Biryani, North Indian',
    rating: '4.1',
    reviews: '2.4K+',
    time: '20–25 mins',
    distance: '3.0 km',
    tag: 'BUY 1 GET 1',
    image: foodImages.biryani,
    category: 'Biryani',
  },
];


function SectionHeading({ title, onSeeAll }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <TouchableOpacity onPress={onSeeAll} activeOpacity={0.7}>
        <Text style={styles.seeAll}>See all</Text>
      </TouchableOpacity>
    </View>
  );
}

function SearchBar({ placeholder, onFilterPress }) {
  return (
    <View style={styles.searchBar}>
      <Text style={styles.searchIcon}>⌕</Text>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#9A94AD"
        style={styles.searchInput}
        returnKeyType="search"
      />
      <TouchableOpacity
        style={styles.filterButton}
        onPress={onFilterPress}
        activeOpacity={0.75}
      >
        <Text style={styles.filterIcon}>☷</Text>
      </TouchableOpacity>
    </View>
  );
}


function AnimatedCategoryItem({ item, index, onPress }) {
  const bounceScale = useSharedValue(1);
  const lift = useSharedValue(0);
  const pressScale = useSharedValue(1);

  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.5);

  useEffect(() => {
    // Noticeable, staggered continuous bounce
    bounceScale.value = withDelay(
      index * 140,
      withRepeat(
        withSequence(
          withSpring(1.12, {
            damping: 7,
            stiffness: 180,
          }),
          withSpring(1, {
            damping: 8,
            stiffness: 160,
          }),
          withDelay(1000, withTiming(1, { duration: 100 }))
        ),
        -1,
        false
      )
    );

    // Lift the circle visibly upwards
    lift.value = withDelay(
      index * 140,
      withRepeat(
        withSequence(
          withTiming(-6, { duration: 300 }),
          withSpring(0, {
            damping: 8,
            stiffness: 150,
          }),
          withDelay(1000, withTiming(0, { duration: 100 }))
        ),
        -1,
        false
      )
    );

    // Expanding pulsing border
    ringScale.value = withDelay(
      index * 140,
      withRepeat(
        withSequence(
          withTiming(1.18, { duration: 750 }),
          withTiming(1, { duration: 750 })
        ),
        -1,
        false
      )
    );

    ringOpacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 750 }),
        withTiming(0.35, { duration: 750 })
      ),
      -1,
      true
    );

    return () => {
      cancelAnimation(bounceScale);
      cancelAnimation(lift);
      cancelAnimation(pressScale);
      cancelAnimation(ringScale);
      cancelAnimation(ringOpacity);
    };
  }, [index]);

  const animatedCircleStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: lift.value },
      { scale: bounceScale.value * pressScale.value },
    ],
  }));

  const animatedRingStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ scale: ringScale.value }],
  }));

  return (
    <Reanimated.View
      entering={FadeInDown.delay(index * 100).springify()}
      style={styles.categoryItem}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={() => {
          pressScale.value = withSpring(0.88);
        }}
        onPressOut={() => {
          pressScale.value = withSpring(1);
        }}
        onPress={onPress}
      >
        <Reanimated.View
          style={[styles.categoryImageBorder, animatedCircleStyle]}
        >
          {/* Expanding animated ring */}
          <Reanimated.View
            pointerEvents="none"
            style={[
              styles.categoryPulseRing,
              animatedRingStyle,
            ]}
          />

          <FoodImage
            uri={item.image}
            style={styles.categoryImage}
          />
        </Reanimated.View>

        <Text style={styles.categoryName}>
          {item.name}
        </Text>
      </TouchableOpacity>
    </Reanimated.View>
  );
}


function RestaurantCard({ item, favourite, onToggleFavorite }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Reanimated.View
      style={[styles.restaurantCard, animatedStyle]}
    >
      <View style={styles.restaurantImageWrap}>
        <FoodImage
          uri={item.image}
          style={styles.restaurantImage}
          contentFit="cover"
        />

        <View style={styles.offerPill}>
          <Text style={styles.offerText}>✦ {item.offer}</Text>
        </View>

        <TouchableOpacity
          style={styles.heartButton}
          activeOpacity={0.7}
          onPress={() => onToggleFavorite(item.id)}
        >
          <Ionicons
            name={favourite ? 'heart' : 'heart-outline'}
            size={22}
            color={favourite ? colors.watermelon : colors.ink}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.restaurantName}>{item.name}</Text>
      <Text style={styles.restaurantCuisine}>
        {item.cuisine} · ₹{item.price} for two
      </Text>

      <View style={styles.restaurantMeta}>
        <Text style={styles.rating}>★ {item.rating}</Text>
        <Text style={styles.metaText}>◷ {item.time}</Text>
      </View>
    </Reanimated.View>
  );
}



function TopOfferCard({ item, onPress }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.96);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
    >
      <Reanimated.View
        entering={FadeInDown.springify()}
        style={[styles.topOfferCard, animatedStyle]}
      >
        <View style={styles.topOfferImageWrap}>
          <FoodImage
            uri={item.image}
            style={styles.topOfferImage}
            contentFit="cover"
          />

          <TouchableOpacity
            style={styles.topOfferHeart}
            activeOpacity={0.7}
            onPress={() => { }}
          >
            <Ionicons
              name="heart-outline"
              size={19}
              color={colors.white}
            />
          </TouchableOpacity>

          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.88)']}
            style={styles.topOfferGradient}
          >
            <Text style={styles.topOfferDiscount}>
              {item.offer}
            </Text>
            <Text style={styles.topOfferCondition}>
              {item.condition}
            </Text>
          </LinearGradient>
        </View>

        <View style={styles.topOfferDetails}>
          <Text
            numberOfLines={1}
            style={styles.topOfferName}
          >
            {item.name}
          </Text>

          <View style={styles.topOfferMeta}>
            <Ionicons
              name="star"
              size={12}
              color="#008C89"
            />
            <Text style={styles.topOfferRating}>
              {item.rating}
            </Text>
            <Text style={styles.topOfferTime}>
              • {item.time}
            </Text>
          </View>

          <Text
            numberOfLines={1}
            style={styles.topOfferSubtitle}
          >
            {item.subtitle}
          </Text>
        </View>
      </Reanimated.View>
    </TouchableOpacity>
  );
}



// function BestSellerCard({
//   item,

//   onPress,
//   onToggleFavorite,
// }) {
//   const [favourite, setFavourite] = useState(false);
//   const scale = useSharedValue(1);

//   const animatedStyle = useAnimatedStyle(() => ({
//     transform: [{ scale: scale.value }],
//   }));

//   const toggleFavourite = () => {
//     const next = !favourite;
//     setFavourite(next);
//     onFavourite(next, item.name);
//   };

//   return (
//     <TouchableOpacity
//       activeOpacity={0.9}
//       onPress={onPress}
//       onPressIn={() => {
//         scale.value = withSpring(0.985);
//       }}
//       onPressOut={() => {
//         scale.value = withSpring(1);
//       }}
//     >
//       <Reanimated.View
//         entering={FadeInDown.springify()}
//         style={[styles.bestSellerCard, animatedStyle]}
//       >
//         <View style={styles.bestSellerImageWrap}>
//           <FoodImage
//             uri={item.image}
//             style={styles.bestSellerImage}
//             contentFit="cover"
//           />

//           <LinearGradient
//             colors={['transparent', 'rgba(0,0,0,0.78)']}
//             style={styles.bestSellerImageGradient}
//           >
//             <Text style={styles.bestSellerTag}>{item.tag}</Text>
//           </LinearGradient>

//           <TouchableOpacity
//             style={styles.bestSellerHeart}
//             onPress={() => onToggleFavorite(item.restaurantId)}
//             activeOpacity={0.7}
//           >
//             <Ionicons
//               name={favourite ? 'heart' : 'heart-outline'}
//               size={23}
//               color={favourite ? colors.watermelon : colors.white}
//             />
//           </TouchableOpacity>
//         </View>

//         <View style={styles.bestSellerInfo}>
//           <Text style={styles.bestSellerBadge}>
//             🏅 Best in {item.category === 'Burgers' ? 'Burger' : 'Mughlai'}
//           </Text>

//           <Text numberOfLines={1} style={styles.bestSellerName}>
//             {item.name}
//           </Text>

//           <View style={styles.bestSellerRatingRow}>
//             <Ionicons name="star" size={14} color="#008C89" />
//             <Text style={styles.bestSellerRating}>
//               {item.rating} ({item.reviews})
//             </Text>
//             <Text style={styles.bestSellerTime}>• {item.time}</Text>
//           </View>

//           <Text numberOfLines={1} style={styles.bestSellerCuisine}>
//             {item.cuisine}
//           </Text>

//           <Text style={styles.bestSellerLocation}>
//             {item.restaurant} • {item.distance}
//           </Text>
//         </View>

//         <TouchableOpacity
//           style={styles.bestSellerMore}
//           onPress={() => onPress(item)}
//         >
//           <Ionicons
//             name="ellipsis-vertical"
//             size={19}
//             color="#999999"
//           />
//         </TouchableOpacity>
//       </Reanimated.View>
//     </TouchableOpacity>
//   );
// }


function SkeletonCard() {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 650,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View style={[styles.skeletonCard, { opacity }]}>
      <View style={styles.skeletonImage} />
      <View style={styles.skeletonLine} />
      <View style={styles.skeletonSmallLine} />
    </Animated.View>
  );
}


function BestSellerCard({
  item,
  favourite,
  onPress,
  onToggleFavorite,
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.985);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
    >
      <Reanimated.View
        entering={FadeInDown.springify()}
        style={[styles.bestSellerCard, animatedStyle]}
      >
        <View style={styles.bestSellerImageWrap}>
          <FoodImage
            uri={item.image}
            style={styles.bestSellerImage}
            contentFit="cover"
          />

          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.78)']}
            style={styles.bestSellerImageGradient}
          >
            <Text style={styles.bestSellerTag}>{item.tag}</Text>
          </LinearGradient>

          <TouchableOpacity
            style={styles.bestSellerHeart}
            onPress={() => onToggleFavorite(item.restaurantId)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={favourite ? 'heart' : 'heart-outline'}
              size={23}
              color={favourite ? colors.watermelon : colors.white}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.bestSellerInfo}>
          <Text style={styles.bestSellerBadge}>
            🏅 Best in {item.category === 'Burgers' ? 'Burger' : 'Mughlai'}
          </Text>

          <Text numberOfLines={1} style={styles.bestSellerName}>
            {item.name}
          </Text>

          <View style={styles.bestSellerRatingRow}>
            <Ionicons name="star" size={14} color={colors.teal} />
            <Text style={styles.bestSellerRating}>
              {item.rating} ({item.reviews})
            </Text>
            <Text style={styles.bestSellerTime}>• {item.time}</Text>
          </View>

          <Text numberOfLines={1} style={styles.bestSellerCuisine}>
            {item.cuisine}
          </Text>

          <Text style={styles.bestSellerLocation}>
            {item.restaurant} • {item.distance}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.bestSellerMore}
          onPress={() => onPress(item)}
        >
          <Ionicons
            name="ellipsis-vertical"
            size={19}
            color="#999999"
          />
        </TouchableOpacity>
      </Reanimated.View>
    </TouchableOpacity>
  );
}


export default function HomeScreen({ navigation, route }) {
  const location = route?.params?.location;
  const [savedActiveAddress, setSavedActiveAddress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [filterVisible, setFilterVisible] = useState(false);
  const [filters, setFilters] = useState({});
  const [searchQuery, setSearchQuery] = useState('');

  const { favorites, toggleFavorite } = useShop();

  const entrance = useRef(new Animated.Value(0)).current;
  const bannerFloat = useRef(new Animated.Value(0)).current;
  const bannerShimmer = useRef(new Animated.Value(0)).current;
  const foodImagePulse = useRef(new Animated.Value(1)).current;
  const toastOpacity = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadAddress = async () => {
        try {
          const saved = await getActiveAddress();
          if (isActive) setSavedActiveAddress(saved);
        } catch (error) {
          console.log('Address loading error:', error);
        }
      };

      loadAddress();

      return () => {
        isActive = false;
      };
    }, [])
  );

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1100);

    Animated.timing(entrance, {
      toValue: 1,
      duration: 650,
      useNativeDriver: true,
    }).start();

    const float = Animated.loop(
      Animated.sequence([
        Animated.timing(bannerFloat, {
          toValue: -4,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(bannerFloat, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );

    const shimmer = Animated.loop(
      Animated.timing(bannerShimmer, {
        toValue: 1,
        duration: 2600,
        useNativeDriver: true,
      })
    );

    const imagePulse = Animated.loop(
      Animated.sequence([
        Animated.timing(foodImagePulse, {
          toValue: 1.045,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(foodImagePulse, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    );

    float.start();
    shimmer.start();
    imagePulse.start();

    return () => {
      clearTimeout(timer);
      float.stop();
      shimmer.stop();
      imagePulse.stop();
    };
  }, [entrance, bannerFloat, bannerShimmer, foodImagePulse]);

  const showToast = (message) => {
    setToast(message);
    toastOpacity.setValue(0);

    Animated.sequence([
      Animated.timing(toastOpacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.delay(1500),
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const address =
    savedActiveAddress?.formattedAddress ||
    [
      savedActiveAddress?.houseNumber,
      savedActiveAddress?.street,
      savedActiveAddress?.area,
      savedActiveAddress?.city,
      savedActiveAddress?.postalCode,
    ].filter(Boolean).join(', ') ||
    location?.formattedAddress ||
    'Add delivery address';

  const filteredRestaurants = restaurants.filter((item) => {
    const query = searchQuery.trim().toLowerCase();

    const matchesSearch =
      !query ||
      item.name?.toLowerCase().includes(query) ||
      item.cuisine?.toLowerCase().includes(query);

    const matchesCategory =
      !filters.category ||
      item.cuisine?.toLowerCase().includes(
        String(filters.category).toLowerCase()
      );

    return matchesSearch && matchesCategory;
  });

  const openRestaurants = () => {
    navigation.navigate('Restaurants');
  };

  const openRestaurant = (item) => {
    navigation.navigate('RestaurantDetails', {
      restaurantId: item.id,
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          style={{
            opacity: entrance,
            transform: [{
              translateY: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            }],
          }}
        >
          {/* HEADER */}
          <View style={styles.topHeader}>
            <TouchableOpacity
              style={styles.locationArea}
              onPress={() => navigation.navigate('ManageAddresses')}
              activeOpacity={0.7}
            >
              <View style={styles.locationIconWrap}>
                <Ionicons
                  name="location"
                  size={21}
                  color={colors.teal}
                />
              </View>

              <View style={styles.locationTextWrap}>
                <Text style={styles.deliverTo}>Deliver to</Text>
                <Text numberOfLines={1} style={styles.addressText}>
                  {address} ⌄
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Ionicons
                name="notifications-outline"
                size={22}
                color={colors.ink}
              />
              <View style={styles.notificationBadge} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.profileCircle}
              onPress={() => navigation.navigate('Profile')}
              activeOpacity={0.75}
            >
              <Text style={styles.profileText}>YU</Text>
            </TouchableOpacity>
          </View>

          {/* SEARCH */}
          <View style={styles.searchBar}>
            <Ionicons
              name="search-outline"
              size={21}
              color={colors.muted}
            />

            <TextInput
              placeholder="Search dishes or restaurants"
              placeholderTextColor={colors.muted}
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />

            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setFilterVisible(true)}
            >
              <Ionicons
                name="options-outline"
                size={21}
                color={colors.white}
              />
            </TouchableOpacity>
          </View>

          {/* PROMOTIONAL BANNER */}
          <Animated.View
            style={{ transform: [{ translateY: bannerFloat }] }}
          >
            <LinearGradient
              colors={gradients.warm}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.promoBanner}
            >
              <View style={styles.promoContent}>
                <View style={styles.promoTitleRow}>
                  <Text style={styles.promoTitle}>Flat 50% OFF</Text>
                  <Ionicons name="flame" size={19} color={colors.mango} />
                </View>

                <Text style={styles.promoDescription}>
                  Up to ₹100 on your first order
                </Text>

                <TouchableOpacity
                  style={styles.orderButton}
                  onPress={() => navigation.navigate('Offers')}
                >
                  <Text style={styles.orderButtonText}>Order now</Text>
                </TouchableOpacity>
              </View>

              <Animated.View
                style={{ transform: [{ scale: foodImagePulse }] }}
              >
                <FoodImage
                  uri={foodImages.biryani}
                  style={styles.promoImage}
                />
              </Animated.View>

              <Animated.View
                pointerEvents="none"
                style={[
                  styles.promoShimmer,
                  {
                    transform: [{
                      translateX: bannerShimmer.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-160, 420],
                      }),
                    }, { rotate: '20deg' }],
                  },
                ]}
              />
            </LinearGradient>
          </Animated.View>

          {/* CATEGORIES */}
          <FlatList
            horizontal
            data={categories}
            keyExtractor={(item) => item.name}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
            renderItem={({ item, index }) => (
              <AnimatedCategoryItem
                item={item}
                index={index}
                onPress={() =>
                  navigation.navigate('Restaurants', {
                    category: item.name,
                  })
                }
              />
            )}
          />

          {/* TOP OFFERS */}
          <SectionHeading
            title="Top Offers"
            onSeeAll={() => navigation.navigate('Offers')}
          />

          <FlatList
            horizontal
            data={topOffers}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.topOffersList}
            renderItem={({ item }) => (
              <TopOfferCard
                item={item}
                onPress={() => navigation.navigate('Offers')}
              />
            )}
          />

          {/* POPULAR RESTAURANTS */}
          <SectionHeading
            title="Popular & recommended"
            onSeeAll={openRestaurants}
          />

          {loading ? (
            <ScrollView horizontal>
              <SkeletonCard />
              <SkeletonCard />
            </ScrollView>
          ) : (
            <FlatList
              horizontal
              data={filteredRestaurants}
              keyExtractor={(item) => String(item.id)}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.restaurantList}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => openRestaurant(item)}
                >
                  <RestaurantCard
                    item={item}
                    favourite={favorites.includes(item.id)}
                    onToggleFavorite={(id) => {
                      toggleFavorite(id);
                      showToast(
                        favorites.includes(id)
                          ? 'Removed from favourites'
                          : 'Added to favourites'
                      );
                    }}
                  />
                </TouchableOpacity>
              )}
            />
          )}

          {/* BEST SELLERS */}
          <SectionHeading
            title="Best Sellers"
            onSeeAll={openRestaurants}
          />

          <View style={styles.bestSellerList}>
            {bestSellers.map((item) => (
              <BestSellerCard
                key={item.id}
                item={item}
                favourite={false}
                onToggleFavorite={() =>
                  showToast('Restaurant details coming soon')
                }
                onPress={() =>
                  navigation.navigate('Restaurants', {
                    category: item.category,
                  })
                }
              />
            ))}
          </View>

          {/* TRENDING */}
          <SectionHeading
            title="Trending now"
            onSeeAll={openRestaurants}
          />

          <FlatList
            horizontal
            data={trending}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.trendingList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.trendingCard}
                activeOpacity={0.8}
                onPress={() =>
                  navigation.navigate('Restaurants', {
                    search: item.name,
                  })
                }
              >
                <Image
                  source={{ uri: item.image }}
                  style={styles.trendingImage}
                />

                <View style={styles.trendingInfo}>
                  <Text style={styles.trendingName}>{item.name}</Text>
                  <Text style={styles.trendingRestaurant}>
                    {item.restaurant}
                  </Text>
                  <Text style={styles.trendingPrice}>{item.price}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        </Animated.View>
      </ScrollView>

      {/* TOAST */}
      {toast ? (
        <Animated.View
          style={[styles.toast, { opacity: toastOpacity }]}
          pointerEvents="none"
        >
          <Text style={styles.toastText}>✓ {toast}</Text>
        </Animated.View>
      ) : null}

      {/* FILTER MODAL */}
      <FilterModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        initialFilters={filters}
        onApply={(newFilters) => {
          setFilters(newFilters);
          setFilterVisible(false);
          showToast('Filters applied');
        }}
      />

      <BottomTabBar navigation={navigation} active="Home" />
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  scrollContent: { paddingHorizontal: 18, paddingTop: 48, paddingBottom: 22 },

  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 10,
  },
  locationArea: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9 },
  locationIconWrap: {
    width: 35, height: 35, borderRadius: 18,
    backgroundColor: '#F1E9FF', alignItems: 'center', justifyContent: 'center',
  },
  locationPin: { color: '#008C89', fontSize: 24 },
  locationTextWrap: { flex: 1 },
  deliverTo: { color: '#9991AD', fontSize: 10 },
  addressText: { color: '#241B3D', fontSize: 13, fontWeight: '800' },
  headerIcon: {
    width: 37, height: 37, borderRadius: 20, backgroundColor: colors.white,
    alignItems: 'center', justifyContent: 'center', elevation: 3,
  },
  headerIconText: { fontSize: 22, color: '#241B3D' },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    position: 'relative',
  },

  notificationBadge: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.orange,
    top: 7,
    right: 8,
    borderWidth: 1,
    borderColor: colors.white,
  },



  notificationBadge: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: colors.orange,
    top: 7,
    right: 8,
    borderWidth: 1,
    borderColor: colors.white,
  },
  profileCircle: {
    width: 37, height: 37, borderRadius: 20, borderWidth: 1.5,
    borderColor: colors.orange, backgroundColor: '#FFF2E9',
    alignItems: 'center', justifyContent: 'center',
  },
  profileText: { color: colors.orangeDeep, fontSize: 11, fontWeight: '900' },

  searchBar: {
    height: 46, borderRadius: 15, borderWidth: 1,
    borderColor: '#E8E1F2', flexDirection: 'row',
    alignItems: 'center', paddingLeft: 13, paddingRight: 5,
    marginBottom: 14,
  },
  searchIcon: { fontSize: 24, color: '#9991AD' },
  searchInput: { flex: 1, paddingHorizontal: 8, fontSize: 12, color: colors.ink },
  filterButton: {
    width: 34, height: 34, borderRadius: 11,
    backgroundColor: '#008C89', alignItems: 'center', justifyContent: 'center',
  },
  filterIcon: { color: colors.white, fontSize: 22 },

  categoryList: { paddingBottom: 12, gap: 15 },
  categoryItem: {
    alignItems: 'center',
    width: 59,
    paddingTop: 5,
  },

  categoryImageBorder: {
    width: 51,
    height: 51,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: colors.teal,
    padding: 2,
    backgroundColor: colors.white,
    elevation: 3,
    shadowColor: colors.orange,
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  categoryPulseRing: {
    position: 'absolute',
    top: -3,
    left: -3,
    right: -3,
    bottom: -3,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: colors.orange,
  },

  categoryImage: {
    width: '100%',
    height: '100%',
    borderRadius: 25,
  },

  categoryName: {
    marginTop: 5,
    fontSize: 10,
    color: '#51486A',
    fontWeight: '600',
  },

  promoBanner: {
    height: 112, borderRadius: 19, overflow: 'hidden',
    flexDirection: 'row', alignItems: 'center', paddingLeft: 17,
    marginBottom: 19,
  },
  promoContent: { flex: 1, zIndex: 2 },
  promoTitle: { color: colors.white, fontSize: 22, fontWeight: '900' },
  promoDescription: { color: colors.white, fontSize: 10, marginTop: 2 },
  orderButton: {
    backgroundColor: colors.white, borderRadius: 15,
    paddingHorizontal: 15, paddingVertical: 6, alignSelf: 'flex-start',
    marginTop: 8,
  },
  orderButtonText: { color: '#008C89', fontSize: 10, fontWeight: '900' },
  promoImage: {
    width: 118, height: 118, borderRadius: 60,
    borderWidth: 3, borderColor: colors.white, marginRight: 9,
  },

  sectionHeading: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 10, marginTop: 1,
  },
  sectionTitle: { color: '#241B3D', fontSize: 17, fontWeight: '900' },
  seeAll: { color: '#008C89', fontSize: 11, fontWeight: '700' },

  restaurantList: { gap: 12, paddingBottom: 16 },
  restaurantCard: { width: 225 },
  restaurantImageWrap: {
    height: 130, borderRadius: 16, overflow: 'hidden',
    backgroundColor: colors.soft,
  },
  restaurantImage: { width: '100%', height: '100%' },
  offerPill: {
    position: 'absolute', left: 8, bottom: 8,
    backgroundColor: colors.white, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4,
  },
  offerText: { color: '#008C89', fontSize: 10, fontWeight: '900' },
  heartButton: {
    position: 'absolute', right: 8, top: 8,
    width: 31, height: 31, borderRadius: 17,
    backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center',
  },
  heart: { color: '#241B3D', fontSize: 23, lineHeight: 26 },
  heartActive: { color: '#E94768' },
  restaurantName: { color: '#241B3D', fontSize: 13, fontWeight: '800', marginTop: 8 },
  restaurantCuisine: { color: '#77718A', fontSize: 10, marginTop: 3 },
  restaurantMeta: { flexDirection: 'row', gap: 8, marginTop: 5, alignItems: 'center' },
  rating: { color: '#F29B22', fontSize: 11, fontWeight: '800' },
  metaText: { color: '#77718A', fontSize: 10 },

  trendingList: { gap: 10, paddingBottom: 10 },
  trendingCard: {
    width: 190, height: 70, borderRadius: 15, borderWidth: 1,
    borderColor: '#EAE4F3', padding: 7, flexDirection: 'row',
    alignItems: 'center', gap: 8, backgroundColor: colors.white,
  },
  trendingImage: { width: 54, height: 54, borderRadius: 11 },
  trendingInfo: { flex: 1 },
  trendingName: { color: '#241B3D', fontSize: 11, fontWeight: '800' },
  trendingRestaurant: { color: '#918AA5', fontSize: 9, marginTop: 2 },
  trendingPrice: { color: '#008C89', fontSize: 10, fontWeight: '900', marginTop: 3 },

  skeletonCard: { width: 225, marginRight: 12, paddingBottom: 15 },
  skeletonImage: { height: 130, borderRadius: 16, backgroundColor: '#EAE6EF' },
  skeletonLine: { height: 11, width: '65%', borderRadius: 6, backgroundColor: '#EAE6EF', marginTop: 9 },
  skeletonSmallLine: { height: 8, width: '45%', borderRadius: 6, backgroundColor: '#EAE6EF', marginTop: 7 },
  toast: {
    position: 'absolute', bottom: 90, alignSelf: 'center',
    backgroundColor: '#29213E', paddingHorizontal: 17, paddingVertical: 11,
    borderRadius: 22, elevation: 8,
  },
  toastText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  promoShimmer: {
    position: 'absolute',
    top: -35,
    bottom: -35,
    left: 0,
    width: 48,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.30)',
    zIndex: 5,
  },

  categoryPulseRing: {
    position: 'absolute',
    top: -3,
    left: -3,
    right: -3,
    bottom: -3,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: colors.orange,
  },
  promoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  promoContent: {
    flex: 1,
    zIndex: 2,
    justifyContent: 'center',
  },

  promoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  promoTitle: {
    color: colors.white,
    fontSize: 19,
    fontWeight: '900',
  },

  promoDescription: {
    color: colors.white,
    fontSize: 10,
    marginTop: 3,
  },

  orderButton: {
    backgroundColor: colors.white,
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    marginTop: 8,
  },

  orderButtonText: {
    color: colors.teal,
    fontSize: 10,
    fontWeight: '900',
  },


  /* TOP OFFERS */

  topOffersList: {
    gap: 12,
    paddingBottom: 18,
    paddingRight: 4,
  },

  topOfferCard: {
    width: 118,
    marginRight: 0,
    backgroundColor: colors.white,
    borderRadius: 15,
    overflow: 'hidden',
  },

  topOfferImageWrap: {
    width: '100%',
    height: 132,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: colors.soft,
    position: 'relative',
  },

  topOfferImage: {
    width: '100%',
    height: '100%',
  },

  topOfferHeart: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 3,
    width: 27,
    height: 27,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.20)',
  },

  topOfferGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 48,
    justifyContent: 'flex-end',
    paddingHorizontal: 7,
    paddingBottom: 6,
  },

  topOfferDiscount: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 17,
  },

  topOfferCondition: {
    color: colors.white,
    fontSize: 8,
    fontWeight: '700',
    lineHeight: 11,
  },

  topOfferDetails: {
    paddingTop: 7,
    paddingHorizontal: 2,
    paddingBottom: 5,
    minHeight: 67,
  },

  topOfferName: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 15,
  },

  topOfferMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'nowrap',
    gap: 3,
    marginTop: 4,
  },

  topOfferRating: {
    color: colors.ink,
    fontSize: 9,
    fontWeight: '700',
  },

  topOfferTime: {
    color: colors.muted,
    fontSize: 8,
    flexShrink: 1,
  },

  topOfferSubtitle: {
    color: colors.muted,
    fontSize: 9,
    lineHeight: 13,
    marginTop: 3,
  },


  // BEST SELLERS
  bestSellerList: {
    gap: 14,
    paddingBottom: 18,
  },

  bestSellerCard: {
    minHeight: 138,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 17,
    position: 'relative',
  },

  bestSellerImageWrap: {
    width: 140,
    height: 138,
    borderRadius: 17,
    overflow: 'hidden',
    backgroundColor: colors.soft,
  },

  bestSellerImage: {
    width: '100%',
    height: '100%',
  },

  bestSellerImageGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 52,
    justifyContent: 'flex-end',
    padding: 9,
  },

  bestSellerTag: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '900',
  },

  bestSellerHeart: {
    position: 'absolute',
    top: 9,
    right: 9,
    zIndex: 2,
  },

  bestSellerInfo: {
    flex: 1,
    paddingLeft: 12,
    paddingRight: 17,
    justifyContent: 'center',
  },

  bestSellerBadge: {
    color: colors.orangeDeep,
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 7,
  },

  bestSellerName: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 5,
  },

  bestSellerRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 5,
  },

  bestSellerRating: {
    color: colors.ink,
    fontSize: 10,
    fontWeight: '800',
  },

  bestSellerTime: {
    color: colors.ink,
    fontSize: 10,
    fontWeight: '600',
  },

  bestSellerCuisine: {
    color: colors.muted,
    fontSize: 11,
    marginBottom: 4,
  },

  bestSellerLocation: {
    color: colors.muted,
    fontSize: 10,
  },

  bestSellerMore: {
    position: 'absolute',
    top: 5,
    right: 0,
    padding: 3,
  },



});