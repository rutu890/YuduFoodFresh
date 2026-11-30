
import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    Image,
    TouchableOpacity,
    StyleSheet,
    Linking,
    FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { restaurants } from '../data/catalog';
import { colors } from '../constants/colors';

export default function RestaurantInfoScreen({ route, navigation }) {
    const restaurant = useMemo(
        () =>
            restaurants.find(r => r.id === route.params?.restaurantId) ||
            restaurants[0],
        [route.params?.restaurantId]
    );

    const [activePhoto, setActivePhoto] = useState(0);

    const photos = restaurant.photos?.length
        ? restaurant.photos
        : [restaurant.image];

    const openPhone = () => {
        if (restaurant.phone) {
            Linking.openURL(`tel:${restaurant.phone}`);
        }
    };

    const openDirections = () => {
        const destination = restaurant.fullAddress || restaurant.area;
        const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${restaurant.name}, ${destination}`
        )}`;
        Linking.openURL(url);
    };

    const openDiningPage = () => {
        if (restaurant.diningPageUrl) {
            Linking.openURL(restaurant.diningPageUrl);
        }
    };

    return (
        <View style={styles.screen}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Top restaurant information card */}
                <View style={styles.infoCard}>
                    <View style={styles.headingRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.restaurantName}>
                                {restaurant.name}
                            </Text>

                            <Text style={styles.subtitle}>
                                {restaurant.cuisine} · ₹{restaurant.price} for two
                            </Text>
                        </View>

                        <View style={styles.rating}>
                            <Ionicons name="star" size={12} color="#fff" />
                            <Text style={styles.ratingText}>
                                {restaurant.rating}
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.address}>
                        {restaurant.fullAddress || restaurant.area}
                    </Text>

                    {/* Action buttons */}
                    <View style={styles.actions}>
                        {!!restaurant.phone && (
                            <TouchableOpacity
                                style={styles.actionCircle}
                                onPress={openPhone}
                            >
                                <Ionicons name="call-outline" size={21} color={colors.teal} />
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity
                            style={styles.actionCircle}
                            onPress={openDirections}
                        >
                            <Ionicons name="navigate-outline" size={21} color={colors.teal} />
                        </TouchableOpacity>

                        {!!restaurant.diningPageUrl && (
                            <TouchableOpacity
                                style={styles.diningButton}
                                onPress={openDiningPage}
                            >
                                <Ionicons name="restaurant-outline" size={18} color={colors.teal} />
                                <Text style={styles.diningText}>View dining page</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <View style={styles.divider} />

                    {/* Opening hours */}
                    <View style={styles.detailRow}>
                        <Ionicons name="time-outline" size={19} color={colors.muted} />
                        <Text style={styles.detailText}>
                            {restaurant.openingHours
                                ? `${restaurant.openingHours}${restaurant.closingTime
                                    ? ` · Closes ${restaurant.closingTime}`
                                    : ''
                                }`
                                : 'Opening hours not available'}
                        </Text>
                    </View>

                    <View style={styles.dashedDivider} />

                    {/* Delivery and dining */}
                    <View style={styles.detailRow}>
                        <Ionicons name="storefront-outline" size={19} color={colors.muted} />
                        <Text style={styles.detailText}>
                            {restaurant.deliveryAvailable && restaurant.diningAvailable
                                ? 'Provides both delivery & dining'
                                : restaurant.deliveryAvailable
                                    ? 'Provides delivery'
                                    : restaurant.diningAvailable
                                        ? 'Dining available'
                                        : 'Service information not available'}
                        </Text>
                    </View>

                    <View style={styles.dashedDivider} />

                    {/* Restaurant photos */}
                    <View style={styles.detailRow}>
                        <Ionicons name="images-outline" size={19} color={colors.muted} />
                        <Text style={styles.detailText}>Photos</Text>
                    </View>

                    <FlatList
                        horizontal
                        data={photos}
                        keyExtractor={(_, index) => `${restaurant.id}-photo-${index}`}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.photoList}
                        onMomentumScrollEnd={event => {
                            const index = Math.round(
                                event.nativeEvent.contentOffset.x / 140
                            );
                            setActivePhoto(index);
                        }}
                        renderItem={({ item }) => (
                            <Image
                                source={{ uri: item }}
                                style={styles.restaurantPhoto}
                            />
                        )}
                    />

                    {photos.length > 1 && (
                        <Text style={styles.photoCount}>
                            {Math.min(activePhoto + 1, photos.length)} / {photos.length} photos
                        </Text>
                    )}

                    {/* Live since */}
                    <View style={[styles.detailRow, styles.liveRow]}>
                        <Ionicons name="phone-portrait-outline" size={19} color={colors.muted} />
                        <Text style={styles.detailText}>
                            {restaurant.liveSince
                                ? `Live on YUDU since ${restaurant.liveSince}`
                                : 'Restaurant information on YUDU'}
                        </Text>
                    </View>
                </View>

                {/* Customer experience section */}
                <View style={styles.experienceCard}>
                    <Text style={styles.experienceTitle}>
                        Had a bad experience here?
                    </Text>

                    <Text style={styles.experienceSubtitle}>
                        Let us know so we can help improve your experience.
                    </Text>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Fixed bottom action */}
            <View style={styles.bottomBar}>
                <TouchableOpacity
                    style={styles.menuButton}
                    activeOpacity={0.85}
                    onPress={() =>
                        navigation.navigate('RestaurantDetails', {
                            restaurantId: restaurant.id,
                        })
                    }
                >
                    <Text style={styles.menuButtonText}>
                        Go back to menu
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#F4F7F6',
    },
    scrollContent: {
        paddingHorizontal: 8,
        paddingTop: 48,
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 19,
        padding: 17,
    },
    headingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    restaurantName: {
        fontSize: 21,
        fontWeight: '900',
        color: colors.ink,
    },
    subtitle: {
        fontSize: 11,
        color: colors.muted,
        marginTop: 5,
        lineHeight: 17,
    },
    rating: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: '#159B58',
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: 8,
    },
    ratingText: {
        fontSize: 11,
        color: '#FFFFFF',
        fontWeight: '900',
    },
    address: {
        fontSize: 13,
        lineHeight: 20,
        color: colors.ink,
        marginTop: 10,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        marginTop: 14,
        flexWrap: 'wrap',
    },
    actionCircle: {
        width: 44,
        height: 44,
        borderRadius: 23,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    diningButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        height: 44,
        paddingHorizontal: 13,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 24,
    },
    diningText: {
        fontSize: 12,
        color: colors.ink,
        fontWeight: '700',
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: 14,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 34,
    },
    detailText: {
        flex: 1,
        fontSize: 13,
        color: colors.ink,
    },
    dashedDivider: {
        borderBottomWidth: 1,
        borderColor: colors.border,
        borderStyle: 'dashed',
        marginVertical: 9,
    },
    photoList: {
        gap: 12,
        paddingTop: 12,
    },
    restaurantPhoto: {
        width: 128,
        height: 116,
        borderRadius: 13,
        backgroundColor: colors.soft,
    },
    photoCount: {
        color: colors.muted,
        fontSize: 10,
        marginTop: 7,
        textAlign: 'right',
    },
    liveRow: {
        marginTop: 18,
    },
    experienceCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 17,
        marginTop: 12,
    },
    experienceTitle: {
        fontSize: 14,
        fontWeight: '900',
        color: colors.ink,
    },
    experienceSubtitle: {
        fontSize: 11,
        color: colors.muted,
        marginTop: 7,
        lineHeight: 17,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 8,
        paddingTop: 12,
        paddingBottom: 20,
        elevation: 12,
    },
    menuButton: {
        height: 53,
        borderRadius: 9,
        backgroundColor: '#108448',
        alignItems: 'center',
        justifyContent: 'center',
    },
    menuButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '800',
    },
});
