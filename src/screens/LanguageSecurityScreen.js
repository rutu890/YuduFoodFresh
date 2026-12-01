import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Switch,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../constants/colors";
import BottomTabBar from "../components/BottomTabBar";
import { useShop, getInitials } from "../context/ShopContext";

const LANGUAGES = [
  {
    id: "en-in",
    code: "English (IN)",
    name: "English (India)",
    subname: "Default app language",
    isIcon: true,
    iconName: "globe-outline",
  },
  {
    id: "hi",
    code: "Hindi (HI)",
    name: "Hindi (हिंदी)",
    subname: "मानक हिंदी भाषा",
    letter: "अ",
  },
  {
    id: "kn",
    code: "Kannada (KN)",
    name: "Kannada (ಕನ್ನಡ)",
    subname: "ಕರ್ನಾಟಕ ಪ್ರಾದೇಶಿಕ",
    letter: "ಕ",
  },
  {
    id: "te",
    code: "Telugu (TE)",
    name: "Telugu (తెలుగు)",
    subname: "ప్రాంతీయ భాష",
    letter: "తె",
  },
  {
    id: "ta",
    code: "Tamil (TA)",
    name: "Tamil (தமிழ்)",
    subname: "தமிழ் மொழி",
    letter: "த",
  },
  {
    id: "ml",
    code: "Malayalam (ML)",
    name: "Malayalam (മലയാളം)",
    subname: "കേരള ഭാഷ",
    letter: "മ",
  },
];

export default function LanguageSecurityScreen({ navigation }) {
  const { cart, profile } = useShop();
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const initials = getInitials(profile?.name || "Arjun Menon");

  const [selectedLanguage, setSelectedLanguage] = useState("en-in");
  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  // Change Password Modal state
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordSuccessMessage, setPasswordSuccessMessage] = useState("");

  // 2FA details modal state
  const [twoFactorModalVisible, setTwoFactorModalVisible] = useState(false);

  const activeLangObj =
    LANGUAGES.find((l) => l.id === selectedLanguage) || LANGUAGES[0];

  const handleSelectLanguage = (lang) => {
    setSelectedLanguage(lang.id);
  };

  const handleBiometricToggle = (value) => {
    setBiometricEnabled(value);
    Alert.alert(
      value ? "Biometrics Enabled" : "Biometrics Disabled",
      value
        ? "You can now use Touch ID, Face ID, or your device biometric sensor for one-tap payments and logins."
        : "Biometric authorization has been turned off for this account.",
    );
  };

  const handleToggle2FA = () => {
    const nextState = !twoFactorEnabled;
    setTwoFactorEnabled(nextState);
    Alert.alert(
      nextState
        ? "Two-Factor Authentication Enabled"
        : "Two-Factor Authentication Disabled",
      nextState
        ? `SMS OTP verification is now active for ${profile?.phone || "+91 98888 88910"}.`
        : "Two-factor protection has been disabled. We recommend keeping it active for enhanced account safety.",
    );
  };

  const handleChangePasswordSubmit = () => {
    if (!currentPassword.trim()) {
      Alert.alert(
        "Required Field",
        "Please enter your current account password.",
      );
      return;
    }
    if (!newPassword.trim() || newPassword.length < 6) {
      Alert.alert(
        "Invalid Password",
        "New password must be at least 6 characters long.",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert(
        "Password Mismatch",
        "New password and confirm password do not match.",
      );
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordModalVisible(false);
    setPasswordSuccessMessage("Account password updated successfully!");
    setTimeout(() => {
      setPasswordSuccessMessage("");
    }, 4000);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />

      {/* Top App Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
          >
            <Ionicons name="arrow-back" size={20} color={colors.ink} />
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Language & Security</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.userAvatarWrap}>
            <Text style={styles.userAvatarText}>{initials}</Text>
          </View>

          <View style={styles.userInfoWrap}>
            <View style={styles.userNameRow}>
              <Text style={styles.userName}>
                {profile?.name || "Arjun Menon"}
              </Text>
              <Ionicons name="checkmark-circle" size={15} color={colors.teal} />
            </View>
            <Text style={styles.userPhone}>
              {profile?.phone || "+91 98888 88910"}
            </Text>
          </View>

          <View style={styles.goldPill}>
            <Text style={styles.goldPillText}>YUDU Gold</Text>
          </View>
        </View>

        {/* Feedback message if password updated */}
        {!!passwordSuccessMessage && (
          <View style={styles.successToast}>
            <Ionicons name="checkmark-circle" size={18} color={colors.teal} />
            <Text style={styles.successToastText}>
              {passwordSuccessMessage}
            </Text>
          </View>
        )}

        {/* Section 1: APP LANGUAGE */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>APP LANGUAGE</Text>
          <View style={styles.sectionHeaderRight}>
            <Ionicons name="language-outline" size={15} color={colors.orange} />
            <Text style={styles.sectionHeaderRightText}>
              {activeLangObj.code}
            </Text>
          </View>
        </View>

        <View style={styles.cardContainer}>
          {LANGUAGES.map((item, index) => {
            const isSelected = selectedLanguage === item.id;
            const isLast = index === LANGUAGES.length - 1;

            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.languageRow, !isLast && styles.rowDivider]}
                activeOpacity={0.7}
                onPress={() => handleSelectLanguage(item)}
              >
                <View style={styles.languageIconCircle}>
                  {item.isIcon ? (
                    <Ionicons
                      name={item.iconName}
                      size={18}
                      color={colors.orange}
                    />
                  ) : (
                    <Text style={styles.languageLetterText}>{item.letter}</Text>
                  )}
                </View>

                <View style={styles.languageTextWrap}>
                  <Text style={styles.languageNameText}>{item.name}</Text>
                  <Text style={styles.languageSubnameText}>{item.subname}</Text>
                </View>

                {isSelected ? (
                  <View style={styles.radioSelected}>
                    <Ionicons name="checkmark" size={14} color={colors.white} />
                  </View>
                ) : (
                  <View style={styles.radioUnselected} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section 2: ACCOUNT SECURITY & BIOMETRICS */}
        <Text style={styles.sectionHeaderSingle}>
          ACCOUNT SECURITY & BIOMETRICS
        </Text>

        <View style={styles.cardContainer}>
          {/* Biometric Login */}
          <View style={[styles.securityRow, styles.rowDivider]}>
            <View style={styles.securityIconCircle}>
              <Ionicons
                name="finger-print-outline"
                size={20}
                color={colors.orange}
              />
            </View>

            <View style={styles.securityTextWrap}>
              <Text style={styles.securityTitleText}>Biometric Login</Text>
              <Text style={styles.securitySubText}>
                Use Fingerprint or Face ID to quickly access your account and
                express payments
              </Text>
            </View>

            <Switch
              value={biometricEnabled}
              onValueChange={handleBiometricToggle}
              trackColor={{ false: colors.border, true: colors.orange }}
              thumbColor={colors.white}
              ios_backgroundColor={colors.border}
            />
          </View>

          {/* Two-Factor Authentication */}
          <TouchableOpacity
            style={styles.securityRow}
            activeOpacity={0.7}
            onPress={handleToggle2FA}
          >
            <View
              style={[
                styles.securityIconCircle,
                { backgroundColor: colors.soft },
              ]}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color={colors.teal}
              />
            </View>

            <View style={styles.securityTextWrap}>
              <Text style={styles.securityTitleText}>
                Two-Factor Authentication
              </Text>
              <Text style={styles.securitySubText}>
                Send SMS OTP to{" "}
                <Text style={styles.boldSubText}>
                  {profile?.phone || "+91 98888 88910"}
                </Text>{" "}
                on every new login attempt
              </Text>
            </View>

            <View
              style={[
                styles.badgePill,
                {
                  backgroundColor: twoFactorEnabled ? colors.aqua : colors.soft,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgePillText,
                  { color: twoFactorEnabled ? colors.tealDeep : colors.muted },
                ]}
              >
                {twoFactorEnabled ? "ENABLED" : "DISABLED"}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Section 3: SECURITY CREDENTIALS & PRIVACY */}
        <Text style={styles.sectionHeaderSingle}>
          SECURITY CREDENTIALS & PRIVACY
        </Text>

        <View style={styles.cardContainer}>
          <TouchableOpacity
            style={styles.securityRow}
            activeOpacity={0.7}
            onPress={() => setPasswordModalVisible(true)}
          >
            <View style={styles.securityIconCircle}>
              <Ionicons name="keypad-outline" size={19} color={colors.orange} />
            </View>

            <View style={styles.securityTextWrap}>
              <Text style={styles.securityTitleText}>
                Change Account Password
              </Text>
              <Text style={styles.securitySubText}>
                Last changed 45 days ago
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Change Password Modal */}
      <Modal
        visible={passwordModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPasswordModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Password</Text>
              <TouchableOpacity
                onPress={() => setPasswordModalVisible(false)}
                style={styles.modalCloseBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color={colors.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Create a strong password with at least 6 characters to secure your
              YuDu account.
            </Text>

            {/* Current Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CURRENT PASSWORD</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.modalInput}
                  secureTextEntry={!showCurrentPassword}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="Enter current password"
                  placeholderTextColor={colors.muted}
                />
                <TouchableOpacity
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={
                      showCurrentPassword ? "eye-off-outline" : "eye-outline"
                    }
                    size={18}
                    color={colors.muted}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* New Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>NEW PASSWORD</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.modalInput}
                  secureTextEntry={!showNewPassword}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="At least 6 characters"
                  placeholderTextColor={colors.muted}
                />
                <TouchableOpacity
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                    size={18}
                    color={colors.muted}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm New Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CONFIRM NEW PASSWORD</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.modalInput}
                  secureTextEntry={!showNewPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Re-enter new password"
                  placeholderTextColor={colors.muted}
                />
              </View>
            </View>

            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setPasswordModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleChangePasswordSubmit}
                activeOpacity={0.8}
              >
                <Text style={styles.submitBtnText}>Update Password</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bottom Tab Bar */}
      <BottomTabBar
        navigation={navigation}
        active="Profile"
        cartCount={cartCount}
      />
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
    gap: 12,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.ink,
  },
  topAvatarBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },

  // User Card
  userCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 18,
  },
  userAvatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.vanilla,
  },
  userAvatarText: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.orangeDeep,
  },
  userInfoWrap: {
    flex: 1,
    marginLeft: 12,
  },
  userNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  userName: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.ink,
  },
  userPhone: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  goldPill: {
    backgroundColor: colors.vanilla,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  goldPillText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.orangeDeep,
  },

  // Success Toast
  successToast: {
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.teal,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  successToastText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.tealDeep,
    flex: 1,
  },

  // Section Headers
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    marginTop: 4,
    paddingHorizontal: 2,
  },
  sectionHeaderTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 0.6,
  },
  sectionHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  sectionHeaderRightText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.orange,
  },
  sectionHeaderSingle: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 0.6,
    marginBottom: 10,
    marginTop: 18,
    paddingHorizontal: 2,
  },

  // Containers
  cardContainer: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  // Language row
  languageRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  languageIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  languageLetterText: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.orangeDeep,
  },
  languageTextWrap: {
    flex: 1,
    marginLeft: 14,
  },
  languageNameText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.ink,
  },
  languageSubnameText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  radioSelected: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  radioUnselected: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.border,
  },

  // Security row
  securityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  securityIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  securityTextWrap: {
    flex: 1,
    marginHorizontal: 14,
  },
  securityTitleText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.ink,
  },
  securitySubText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 3,
    lineHeight: 16,
  },
  boldSubText: {
    fontWeight: "700",
    color: colors.ink,
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  bottomSpacer: {
    height: 20,
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.ink,
    opacity: 0.98,
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.ink,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSubtitle: {
    fontSize: 12,
    color: colors.muted,
    marginBottom: 18,
    lineHeight: 17,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.soft,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
  },
  modalInput: {
    flex: 1,
    height: 44,
    fontSize: 13,
    color: colors.ink,
  },
  eyeBtn: {
    padding: 6,
  },
  modalActionRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 18,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.ink,
  },
  submitBtn: {
    flex: 1.5,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.white,
  },
});
