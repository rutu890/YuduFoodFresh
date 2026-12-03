
import React, { useEffect, useMemo, useRef, useState } from "react";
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
  Animated,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { colors, gradients } from "../constants/colors";
import { getInitials, useShop } from "../context/ShopContext";

const GENDERS = ["Male", "Female", "Other"];

const DIETARY_OPTIONS = [
  { id: "Pure Veg", label: "Pure Veg", dotColor: colors.teal },
  { id: "Non-Veg", label: "Non-Veg", dotColor: colors.mango },
  {
    id: "No Preference",
    label: "No Preference",
    icon: "restaurant-outline",
  },
];

const CUISINE_OPTIONS = [
  "Biryani",
  "North Indian",
  "Italian",
  "Desserts",
  "South Indian",
  "Burgers",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_REGEX = /^[\p{L}\p{M}][\p{L}\p{M}'’ -]*$/u;

function validateName(value) {
  const clean = value.trim();

  if (!clean) return "Please enter your full name.";
  if (clean.length < 2) return "Name must contain at least 2 characters.";
  if (clean.length > 60) return "Name cannot exceed 60 characters.";
  if (!NAME_REGEX.test(clean)) {
    return "Use letters, spaces, apostrophes or hyphens only.";
  }

  return "";
}

function normalizeIndianPhone(value) {
  const digits = value.replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }

  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }

  return digits;
}

function validateEmail(value) {
  const clean = value.trim();

  if (!clean) return "";
  if (clean.length > 254) return "Email address is too long.";
  if (!EMAIL_REGEX.test(clean)) return "Enter a valid email address.";

  return "";
}

function validateDOB(value) {
  const clean = value.trim();

  if (!clean) return "";

  const match = clean.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

  if (!match) return "Use DD/MM/YYYY format.";

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (year < 1900) return "Year must be 1900 or later.";

  const date = new Date(year, month - 1, day);

  const isRealDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  if (!isRealDate) return "Enter a valid calendar date.";

  const today = new Date();
  today.setHours(23, 59, 59, 999);

  if (date > today) return "Date of birth cannot be in the future.";

  return "";
}

function FieldError({ message }) {
  if (!message) return null;

  return (
    <Animated.View style={styles.errorWrap}>
      <Ionicons
        name="alert-circle-outline"
        size={13}
        color={colors.coral}
      />
      <Text style={styles.errorText}>{message}</Text>
    </Animated.View>
  );
}

function VerifiedBadge() {
  return (
    <View style={styles.verifiedPill}>
      <Ionicons
        name="checkmark-circle"
        size={12}
        color={colors.teal}
      />
      <Text style={styles.verifiedText}>Verified</Text>
    </View>
  );
}

export default function EditProfileScreen({ navigation }) {
  const shop = useShop();
  const profile = shop.profile || {};
  const updateProfile = shop.updateProfile;

  const [name, setName] = useState(profile.name || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [email, setEmail] = useState(profile.email || "");
  const [dob, setDob] = useState(profile.dob || "");
  const [gender, setGender] = useState(profile.gender || "");
  const [dietary, setDietary] = useState(
    profile.dietary || "No Preference"
  );
  const [cuisines, setCuisines] = useState(
    Array.isArray(profile.cuisines) ? profile.cuisines : []
  );
  const [profilePhotoUri, setProfilePhotoUri] = useState(
    profile.photoUri || null
  );

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [saving, setSaving] = useState(false);
  const [emailVerificationRequired, setEmailVerificationRequired] =
    useState(false);

  const entranceOpacity = useRef(new Animated.Value(0)).current;
  const entranceY = useRef(new Animated.Value(12)).current;
  const saveScale = useRef(new Animated.Value(1)).current;
  const avatarScale = useRef(new Animated.Value(1)).current;

  const initials = useMemo(
    () => getInitials(name.trim() || profile.name || ""),
    [name, profile.name]
  );

  const phoneVerified =
    profile.phoneVerified !== false && Boolean(profile.phone);

  const emailVerified =
    Boolean(profile.emailVerified) &&
    !emailVerificationRequired &&
    email.trim().toLowerCase() ===
      String(profile.email || "").trim().toLowerCase();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(entranceOpacity, {
        toValue: 1,
        duration: 380,
        useNativeDriver: true,
      }),
      Animated.spring(entranceY, {
        toValue: 0,
        speed: 16,
        bounciness: 3,
        useNativeDriver: true,
      }),
    ]).start();
  }, [entranceOpacity, entranceY]);

  const markTouched = (field) => {
    setTouched((current) => ({ ...current, [field]: true }));
  };

  const setFieldError = (field, message) => {
    setErrors((current) => ({ ...current, [field]: message }));
  };

  const handleNameChange = (value) => {
    setName(value);

    if (touched.name) {
      setFieldError("name", validateName(value));
    }
  };

  const handleEmailChange = (value) => {
    setEmail(value);
    setEmailVerificationRequired(
      value.trim().toLowerCase() !==
        String(profile.email || "").trim().toLowerCase()
    );

    if (touched.email) {
      setFieldError("email", validateEmail(value));
    }
  };

  const handleDOBChange = (value) => {
    setDob(value);

    if (touched.dob) {
      setFieldError("dob", validateDOB(value));
    }
  };

  const toggleCuisine = (item) => {
    setCuisines((current) => {
      const next = current.includes(item)
        ? current.filter((cuisine) => cuisine !== item)
        : [...current, item];

      if (touched.cuisines) {
        setFieldError(
          "cuisines",
          next.length < 3
            ? "Select at least 3 favorite cuisines."
            : ""
        );
      }

      return next;
    });
  };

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

      if (result.canceled || !result.assets?.length) return;

      const uri = result.assets[0].uri;
      setProfilePhotoUri(uri);

      Animated.sequence([
        Animated.spring(avatarScale, {
          toValue: 0.92,
          useNativeDriver: true,
        }),
        Animated.spring(avatarScale, {
          toValue: 1,
          speed: 15,
          bounciness: 5,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (error) {
      console.error("Profile image picker error:", error);
      Alert.alert(
        "Unable to Select Photo",
        "Please try again."
      );
    }
  };

  const handlePhoneChangeRequest = () => {
    Alert.alert(
      "Change Mobile Number",
      "Your current number is verified. To change it, an OTP verification flow is required. Your verified number will remain unchanged until verification succeeds.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          onPress: () => {
            // Connect your OTP screen here when it is implemented.
            // navigation.navigate("VerifyPhone", { currentPhone: phone });
          },
        },
      ]
    );
  };

  const validateForm = () => {
    const nextErrors = {
      name: validateName(name),
      email: validateEmail(email),
      dob: validateDOB(dob),
      cuisines:
        cuisines.length < 3
          ? "Select at least 3 favorite cuisines."
          : "",
    };

    setErrors(nextErrors);
    setTouched({
      name: true,
      email: true,
      dob: true,
      cuisines: true,
    });

    return !Object.values(nextErrors).some(Boolean);
  };

  const handleSave = async () => {
    if (saving) return;

    if (!validateForm()) {
      Alert.alert(
        "Check your details",
        "Please correct the highlighted fields before saving."
      );
      return;
    }

    if (typeof updateProfile !== "function") {
      Alert.alert(
        "Profile unavailable",
        "The updateProfile method was not found in ShopContext."
      );
      return;
    }

    setSaving(true);

    Animated.sequence([
      Animated.spring(saveScale, {
        toValue: 0.97,
        useNativeDriver: true,
      }),
      Animated.spring(saveScale, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();

    const payload = {
      name: name.trim(),
      // Verified number cannot be changed directly from this form.
      phone: profile.phone || phone,
      email: email.trim(),
      dob: dob.trim(),
      gender,
      dietary,
      cuisines: [...cuisines],
      photoUri: profilePhotoUri,
    };

    try {
      // Works with either synchronous or Promise-returning updateProfile.
      await Promise.resolve(updateProfile(payload));

      Alert.alert(
        "Profile Updated!",
        "Your profile details have been saved successfully.",
        [
          {
            text: "Continue",
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false }
      );
    } catch (error) {
      console.error("Profile update failed:", error);
      Alert.alert(
        "Unable to Save",
        "Your profile could not be updated. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const renderInput = ({
    icon,
    value,
    onChangeText,
    placeholder,
    error,
    keyboardType,
    autoCapitalize,
    maxLength,
    editable = true,
    onBlur,
  }) => (
    <>
      <View style={[styles.inputBox, error && styles.inputBoxError]}>
        <Ionicons name={icon} size={16} color={colors.muted} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          style={[styles.input, !editable && styles.readOnlyInput]}
          keyboardType={keyboardType || "default"}
          autoCapitalize={autoCapitalize || "sentences"}
          maxLength={maxLength}
          editable={editable}
          selectionColor={colors.orange}
        />
      </View>
      <FieldError message={error} />
    </>
  );

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.white}
      />

      {/* Navigation */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Go back"
          >
            <Ionicons
              name="arrow-back"
              size={20}
              color={colors.ink}
            />
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Edit Profile</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={{
              opacity: entranceOpacity,
              transform: [{ translateY: entranceY }],
            }}
          >
            {/* YUDU Gold profile hero */}
            <LinearGradient
              colors={gradients.warm}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroCard}
            >
              <Animated.View
                style={[
                  styles.avatarWrap,
                  { transform: [{ scale: avatarScale }] },
                ]}
              >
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
                  activeOpacity={0.75}
                  onPress={handlePickImage}
                  accessibilityLabel="Change profile photo"
                >
                  <Ionicons
                    name="camera-outline"
                    size={13}
                    color={colors.white}
                  />
                </TouchableOpacity>
              </Animated.View>

              <View style={styles.heroNameRow}>
                <Text style={styles.heroName}>
                  {name.trim() || "Your Name"}
                </Text>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color={colors.aqua}
                />
              </View>

              <View style={styles.memberPill}>
                <Ionicons
                  name="ribbon-outline"
                  size={13}
                  color={colors.mango}
                />
                <Text style={styles.memberHighlight}>
                  YUDU GOLD MEMBER
                </Text>
                <View style={styles.memberDot} />
                <Text style={styles.memberSub}>Top 5% Foodie</Text>
              </View>
            </LinearGradient>

            {/* Personal details */}
            <Text style={styles.sectionLabel}>PERSONAL DETAILS</Text>

            <View style={styles.card}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              {renderInput({
                icon: "person-outline",
                value: name,
                onChangeText: handleNameChange,
                placeholder: "Enter full name",
                maxLength: 60,
                error: touched.name ? errors.name : "",
                onBlur: () => {
                  markTouched("name");
                  setFieldError("name", validateName(name));
                },
              })}

              {/* Mobile */}
              <View style={styles.labelRow}>
                <Text style={styles.fieldLabel}>Mobile Number</Text>
                {phoneVerified ? <VerifiedBadge /> : null}
              </View>

              <View style={styles.inputBox}>
                <Ionicons
                  name="call-outline"
                  size={16}
                  color={colors.muted}
                />
                <TextInput
                  value={phone}
                  editable={false}
                  placeholder="+91 98888 88910"
                  placeholderTextColor={colors.muted}
                  style={[styles.input, styles.readOnlyInput]}
                  keyboardType="phone-pad"
                />
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={handlePhoneChangeRequest}
                >
                  <Text style={styles.changeLink}>Change</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.helperText}>
                Changing your number requires OTP verification.
              </Text>

              {/* Email */}
              <View style={styles.labelRow}>
                <Text style={styles.fieldLabel}>Email Address</Text>
                {emailVerified ? <VerifiedBadge /> : null}
              </View>

              {renderInput({
                icon: "mail-outline",
                value: email,
                onChangeText: handleEmailChange,
                placeholder: "Enter email address",
                keyboardType: "email-address",
                autoCapitalize: "none",
                maxLength: 254,
                error: touched.email ? errors.email : "",
                onBlur: () => {
                  markTouched("email");
                  setFieldError("email", validateEmail(email));
                },
              })}

              {emailVerificationRequired && !errors.email ? (
                <Text style={styles.warningText}>
                  Email changed. It will need verification before showing as verified.
                </Text>
              ) : null}

              {/* DOB */}
              <Text style={styles.fieldLabel}>Date of Birth</Text>
              {renderInput({
                icon: "calendar-outline",
                value: dob,
                onChangeText: handleDOBChange,
                placeholder: "DD/MM/YYYY",
                keyboardType: "numeric",
                maxLength: 10,
                error: touched.dob ? errors.dob : "",
                onBlur: () => {
                  markTouched("dob");
                  setFieldError("dob", validateDOB(dob));
                },
              })}
              <Text style={styles.helperText}>
                Optional · Enter date as DD/MM/YYYY
              </Text>

              {/* Gender */}
              <Text style={styles.fieldLabel}>Gender</Text>
              <View style={styles.genderRow}>
                {GENDERS.map((item) => {
                  const active = gender === item;

                  return (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.genderBtn,
                        active && styles.genderBtnActive,
                      ]}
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

            {/* Food preferences */}
            <Text style={styles.sectionLabel}>
              FOOD & DINING PREFERENCES
            </Text>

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
                <Text style={styles.pickHint}>
                  {cuisines.length}/3 minimum
                </Text>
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
              <FieldError
                message={touched.cuisines ? errors.cuisines : ""}
              />
            </View>

            {/* Delivery defaults */}
            <View style={styles.deliveryHeader}>
              <Text style={[styles.sectionLabel, styles.deliveryLabel]}>
                DELIVERY DEFAULTS
              </Text>
            </View>

            <TouchableOpacity
              style={styles.addressCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate("ManageAddresses")}
            >
              <View style={styles.addressIconBox}>
                <Ionicons
                  name="home-outline"
                  size={18}
                  color={colors.orange}
                />
              </View>

              <View style={styles.addressCopy}>
                <View style={styles.addressTitleRow}>
                  <Text style={styles.addressTitle}>Home</Text>
                  <View style={styles.primaryTag}>
                    <Text style={styles.primaryTagText}>Primary</Text>
                  </View>
                </View>
                <Text style={styles.addressSub}>
                  Manage saved delivery addresses
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.muted}
              />
            </TouchableOpacity>

            {/* Save */}
            <Animated.View
              style={{ transform: [{ scale: saveScale }] }}
            >
              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveDisabled]}
                activeOpacity={0.85}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <Text style={styles.saveBtnText}>Saving…</Text>
                ) : (
                  <>
                    <Text style={styles.saveBtnText}>Save Changes</Text>
                    <Ionicons
                      name="checkmark"
                      size={17}
                      color={colors.white}
                    />
                  </>
                )}
              </TouchableOpacity>
            </Animated.View>

            <TouchableOpacity
              style={styles.discardBtn}
              activeOpacity={0.75}
              onPress={() => navigation.goBack()}
              disabled={saving}
            >
              <Text style={styles.discardText}>Discard Changes</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.soft,
  },
  flex: { flex: 1 },

  topBar: {
    backgroundColor: colors.white,
    paddingTop: 46,
    paddingBottom: 12,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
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
  scroll: {
    paddingBottom: 26,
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
    shadowOpacity: 0.2,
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
    overflow: "hidden",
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
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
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
    minHeight: 46,
    marginBottom: 4,
    gap: 9,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputBoxError: {
    borderColor: colors.coral,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: colors.ink,
    fontWeight: "500",
    paddingVertical: 10,
  },
  readOnlyInput: {
    color: colors.muted,
  },
  changeLink: {
    color: colors.orange,
    fontSize: 11,
    fontWeight: "800",
  },
  helperText: {
    fontSize: 10,
    color: colors.muted,
    marginBottom: 12,
    marginTop: 3,
    lineHeight: 15,
  },
  warningText: {
    color: colors.orangeDeep,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
    marginBottom: 8,
  },
  errorWrap: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 5,
    marginTop: 3,
    marginBottom: 9,
  },
  errorText: {
    color: colors.coral,
    fontSize: 11,
    flex: 1,
    lineHeight: 15,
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
    backgroundColor: "rgba(255,255,255,0.22)",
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
    textAlign: "center",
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
    marginTop: 3,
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
  saveDisabled: {
    opacity: 0.65,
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
