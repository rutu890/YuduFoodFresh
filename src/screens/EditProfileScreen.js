import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
  Alert,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { colors, gradients } from "../constants/colors";
// import BottomTabBar from "../components/BottomTabBar";
import { getInitials, useShop } from "../context/ShopContext";

const GENDERS = ["Male", "Female", "Other"];

const DIETARY_OPTIONS = [
  { id: "Pure Veg", label: "Pure Veg", dotColor: colors.teal },
  { id: "Non-Veg", label: "Non-Veg", dotColor: colors.mango },
  { id: "No Preference", label: "No Preference", icon: "restaurant-outline" },
];

const CUISINE_OPTIONS = [
  "Biryani",
  "North Indian",
  "Italian",
  "Desserts",
  "South Indian",
  "Burgers",
];

export default function EditProfileScreen({ navigation }) {
  const { cart, profile, updateProfile } = useShop();
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  // const [name, setName] = useState(profile.name);
  // const [phone, setPhone] = useState(profile.phone);
  // const [email, setEmail] = useState(profile.email);
  // const [dob, setDob] = useState(profile.dob);
  // const [gender, setGender] = useState(profile.gender);
  // const [dietary, setDietary] = useState(profile.dietary);
  // const [cuisines, setCuisines] = useState(profile.cuisines);

  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [dob, setDob] = useState(profile?.dob || '');
  const [gender, setGender] = useState(profile?.gender || '');
  const [dietary, setDietary] = useState(profile?.dietary || 'No Preference');
  const [cuisines, setCuisines] = useState(profile?.cuisines || []);

  const [profilePhotoUri, setProfilePhotoUri] = useState(
    profile?.photoUri || null
  );


  const handlePickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow gallery access to select your profile picture."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length) {
        setProfilePhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Profile image picker error:", error);
      Alert.alert("Unable to Select Photo", "Please try again.");
    }
  };


  const toggleCuisine = (item) => {
    setCuisines((current) =>
      current.includes(item)
        ? current.filter((c) => c !== item)
        : [...current, item],
    );
  };

 
const handleSave = () => {
  const trimmedName = name.trim();
  const trimmedPhone = phone.trim();
  const trimmedEmail = email.trim();
  const trimmedDob = dob.trim();

  // Name validation
  if (!trimmedName || trimmedName.length < 2) {
    Alert.alert(
      "Invalid Name",
      "Please enter a name with at least 2 characters."
    );
    return;
  }

  // Indian mobile number validation
  const phoneDigits = trimmedPhone.replace(/\D/g, "");
  const normalizedPhone = phoneDigits.startsWith("91") &&
    phoneDigits.length === 12
      ? phoneDigits.slice(2)
      : phoneDigits;

  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    Alert.alert(
      "Invalid Mobile Number",
      "Please enter a valid 10-digit Indian mobile number."
    );
    return;
  }

  // Email validation (optional field)
  if (
    trimmedEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)
  ) {
    Alert.alert(
      "Invalid Email",
      "Please enter a valid email address."
    );
    return;
  }

  // Date validation (optional, DD/MM/YYYY)
  if (trimmedDob) {
    const match = trimmedDob.match(
      /^(\d{2})\/(\d{2})\/(\d{4})$/
    );

    if (!match) {
      Alert.alert(
        "Invalid Date",
        "Please enter your date of birth in DD/MM/YYYY format."
      );
      return;
    }

    const [, day, month, year] = match;
    const date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    );

    const validDate =
      date.getFullYear() === Number(year) &&
      date.getMonth() === Number(month) - 1 &&
      date.getDate() === Number(day);

    if (
      !validDate ||
      date > new Date() ||
      Number(year) < 1900
    ) {
      Alert.alert("Invalid Date", "Please enter a valid date of birth.");
      return;
    }
  }

  // Cuisine validation
  if (cuisines.length < 3) {
    Alert.alert(
      "Select Your Preferences",
      "Please select at least 3 favorite cuisines."
    );
    return;
  }

  updateProfile({
    name: trimmedName,
    phone: normalizedPhone,
    email: trimmedEmail,
    dob: trimmedDob,
    gender,
    dietary,
    cuisines,
    photoUri: profilePhotoUri,
  });

  Alert.alert(
    "Profile Updated!",
    "Your profile details have been saved successfully.",
    [
      {
        text: "Continue",
        onPress: () => navigation.goBack(),
      },
    ]
  );
};


  const initials = getInitials(name);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />

      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
          >
            <Ionicons name="arrow-back" size={20} color={colors.ink} />
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Edit Profile</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero Banner Card */}
        <LinearGradient
          colors={gradients.warm}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              {profilePhotoUri ? (
                <Image
                  source={{ uri: profilePhotoUri }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              ) : (
                <Text style={styles.avatarText}>{initials}</Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.cameraBtn}
              activeOpacity={0.8}
              onPress={handlePickImage}
            >
              <Ionicons name="camera-outline" size={13} color={colors.white} />
            </TouchableOpacity>
          </View>

          <View style={styles.heroNameRow}>
            <Text style={styles.heroName}>{name.trim() || "Arun Kumar"}</Text>
            <Ionicons name="checkmark-circle" size={16} color={colors.aqua} />
          </View>

          <View style={styles.memberPill}>
            <Ionicons name="ribbon-outline" size={13} color={colors.mango} />
            <Text style={styles.memberHighlight}>YUDU GOLD MEMBER</Text>
            <View style={styles.memberDot} />
            <Text style={styles.memberSub}>Top 5% Foodie</Text>
          </View>
        </LinearGradient>

        {/* PERSONAL DETAILS */}
        <Text style={styles.sectionLabel}>PERSONAL DETAILS</Text>
        <View style={styles.card}>
          {/* Full Name */}
          <Text style={styles.fieldLabel}>Full Name</Text>
          <View style={styles.inputBox}>
            <Ionicons name="person-outline" size={16} color={colors.muted} />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter full name"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
          </View>

          {/* Mobile Number */}
          <View style={styles.labelRow}>
            <Text style={styles.fieldLabel}>Mobile Number</Text>
            <View style={styles.verifiedPill}>
              <Ionicons name="checkmark-circle" size={12} color={colors.teal} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          </View>
          <View style={styles.inputBox}>
            <Ionicons name="call-outline" size={16} color={colors.muted} />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="+91 98888 88910"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() =>
                Alert.alert(
                  "Change Number",
                  "OTP verification is required to update mobile number.",
                )
              }
            >
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>

          {/* Email Address */}
          <View style={styles.labelRow}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <View style={styles.verifiedPill}>
              <Ionicons name="checkmark-circle" size={12} color={colors.teal} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          </View>
          <View style={styles.inputBox}>
            <Ionicons name="mail-outline" size={16} color={colors.muted} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="Enter email address"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
          </View>

          {/* Date of Birth */}
          <Text style={styles.fieldLabel}>Date of Birth</Text>
          <View style={styles.inputBox}>
            <Ionicons name="calendar-outline" size={16} color={colors.muted} />
            <TextInput
              value={dob}
              onChangeText={setDob}
              placeholder="DD/MM/YYYY"
              placeholderTextColor={colors.muted}
              style={styles.input}
            />
          </View>

          {/* Gender */}
          <Text style={styles.fieldLabel}>Gender</Text>
          <View style={styles.genderRow}>
            {GENDERS.map((item) => {
              const active = gender === item;
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.genderBtn, active && styles.genderBtnActive]}
                  activeOpacity={0.75}
                  onPress={() => setGender(item)}
                >
                  <Text
                    style={[
                      styles.genderText,
                      active && styles.genderTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* FOOD & DINING PREFERENCES */}
        <Text style={styles.sectionLabel}>FOOD & DINING PREFERENCES</Text>
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Dietary Choice</Text>
          <View style={styles.dietaryRow}>
            {DIETARY_OPTIONS.map((option) => {
              const active = dietary === option.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.dietaryCard,
                    active && styles.dietaryCardActive,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => setDietary(option.id)}
                >
                  <View
                    style={[
                      styles.dietaryIconWrap,
                      active && styles.dietaryIconWrapActive,
                    ]}
                  >
                    {option.icon ? (
                      <Ionicons
                        name={option.icon}
                        size={15}
                        color={active ? colors.white : colors.orange}
                      />
                    ) : (
                      <View
                        style={[
                          styles.dietarySquare,
                          { borderColor: option.dotColor },
                        ]}
                      >
                        <View
                          style={[
                            styles.dietaryDot,
                            { backgroundColor: option.dotColor },
                          ]}
                        />
                      </View>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.dietaryLabel,
                      active && styles.dietaryLabelActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.cuisineHeader}>
            <Text style={styles.fieldLabel}>Favorite Cuisines</Text>
            <Text style={styles.pickHint}>Pick at least 3</Text>
          </View>
          <View style={styles.cuisineWrap}>
            {CUISINE_OPTIONS.map((item) => {
              const selected = cuisines.includes(item);
              return (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.cuisineChip,
                    selected && styles.cuisineChipActive,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => toggleCuisine(item)}
                >
                  <Text
                    style={[
                      styles.cuisineText,
                      selected && styles.cuisineTextActive,
                    ]}
                  >
                    {item} {selected ? "✓" : "+"}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* DELIVERY DEFAULTS */}
        <View style={styles.deliveryHeader}>
          <Text style={[styles.sectionLabel, styles.deliveryLabel]}>
            DELIVERY DEFAULTS
          </Text>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => navigation.navigate("ManageAddresses")}
          >
            {/* <Text style={styles.manageAll}>Manage All (4)</Text> */}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.addressCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("ManageAddresses")}
        >
          <View style={styles.addressIconBox}>
            <Ionicons name="home-outline" size={18} color={colors.orange} />
          </View>
          <View style={styles.addressCopy}>
            <View style={styles.addressTitleRow}>
              <Text style={styles.addressTitle}>Home</Text>
              <View style={styles.primaryTag}>
                <Text style={styles.primaryTagText}>Primary</Text>
              </View>
            </View>
            {/* <Text style={styles.addressSub} numberOfLines={1}>
              Flat 402, Skyline Towers, Indiranagar
            </Text> */}
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </TouchableOpacity>

        {/* Save & Discard */}
        <TouchableOpacity
          style={styles.saveBtn}
          activeOpacity={0.85}
          onPress={handleSave}
        >
          <Text style={styles.saveBtnText}>Save Changes</Text>
          <Ionicons name="checkmark" size={17} color={colors.white} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.discardBtn}
          activeOpacity={0.75}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.discardText}>Discard Changes</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Bottom Tab Bar: Home, Restaurants, Cart, Offers */}
      {/* <BottomTabBar
        navigation={navigation}
        active="Profile"
        cartCount={cartCount}
      /> */}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.soft,
  },

  topBar: {
    backgroundColor: colors.white,
    paddingTop: 46,
    paddingBottom: 12,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.ink,
  },
  profileBadgeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },

  scroll: {
    paddingBottom: 22,
  },

  heroCard: {
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 22,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "center",
    elevation: 4,
    shadowColor: colors.orangeDeep,
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  avatarWrap: {
    position: "relative",
    marginBottom: 10,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.vanilla,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
  width: "100%",
  height: "100%",
  borderRadius: 36,
},
  avatarText: {
    color: colors.orangeDeep,
    fontWeight: "900",
    fontSize: 23,
  },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.orangeDeep,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  heroNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 8,
  },
  heroName: {
    color: colors.white,
    fontWeight: "900",
    fontSize: 18,
  },
  memberPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.22)",
  },
  memberHighlight: {
    color: colors.white,
    fontWeight: "800",
    fontSize: 10,
    letterSpacing: 0.4,
  },
  memberDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.vanilla,
  },
  memberSub: {
    color: colors.vanilla,
    fontWeight: "600",
    fontSize: 10,
  },

  sectionLabel: {
    marginTop: 18,
    marginBottom: 8,
    marginHorizontal: 20,
    fontSize: 10,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 0.9,
  },

  card: {
    marginHorizontal: 16,
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 1,
    shadowColor: colors.ink,
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.ink,
    marginBottom: 6,
    marginTop: 4,
  },
  verifiedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.soft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 6,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.teal,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.soft,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 12,
    gap: 9,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: colors.ink,
    fontWeight: "500",
  },
  changeLink: {
    color: colors.orange,
    fontSize: 11,
    fontWeight: "800",
  },

  genderRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 2,
  },
  genderBtn: {
    flex: 1,
    height: 40,
    borderRadius: 11,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  genderBtnActive: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
  },
  genderText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
  },
  genderTextActive: {
    color: colors.white,
    fontWeight: "800",
  },

  dietaryRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  dietaryCard: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: colors.soft,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dietaryCardActive: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
  },
  dietaryIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  dietaryIconWrapActive: {
    backgroundColor: "rgba(255, 255, 255, 0.22)",
  },
  dietarySquare: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  dietaryDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  dietaryLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.ink,
  },
  dietaryLabelActive: {
    color: colors.white,
  },

  cuisineHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  pickHint: {
    fontSize: 10,
    color: colors.muted,
  },
  cuisineWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  cuisineChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cuisineChipActive: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
  },
  cuisineText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.ink,
  },
  cuisineTextActive: {
    color: colors.white,
  },

  deliveryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
    marginBottom: 8,
    marginHorizontal: 20,
  },
  deliveryLabel: {
    marginTop: 0,
    marginBottom: 0,
    marginHorizontal: 0,
  },
  manageAll: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.orange,
  },
  addressCard: {
    marginHorizontal: 16,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    elevation: 1,
    shadowColor: colors.ink,
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  addressIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  addressCopy: {
    flex: 1,
  },
  addressTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  addressTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.ink,
  },
  primaryTag: {
    backgroundColor: colors.vanilla,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  primaryTagText: {
    fontSize: 9,
    fontWeight: "800",
    color: colors.orangeDeep,
  },
  addressSub: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },

  saveBtn: {
    marginHorizontal: 16,
    marginTop: 20,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.orange,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    elevation: 3,
    shadowColor: colors.orangeDeep,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  saveBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: "900",
  },
  discardBtn: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 8,
  },
  discardText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "700",
  },
});
