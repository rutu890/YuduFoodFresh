import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
  Modal,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { colors, gradients } from "../constants/colors";
import BottomTabBar from "../components/BottomTabBar";
import { useShop } from "../context/ShopContext";

const DOCUMENTS = [
  {
    id: "tos",
    category: "Terms of Service",
    title: "Terms of Service (Customer)",
    description:
      "General platform usage, order execution, merchant interactions, and electronic contracting rules.",
    effectiveDate: "Effective: Nov 15, 2024",
    readTime: "12 min read",
    icon: "document-text-outline",
    hasBadge: false,
    footerLeftIcon: "time-outline",
    footerLeftText: "Effective: Nov 15, 2024",
    fullContent: [
      {
        heading: "1. Introduction & Acceptance",
        body: "Welcome to YuDu Food Fresh. By accessing or using our mobile application and related delivery services, you enter into a legally binding agreement governed by the Information Technology Act, 2000 and applicable consumer protection statutes.",
      },
      {
        heading: "2. Account Registration & Security",
        body: "You are responsible for maintaining the confidentiality of your login credentials, OTP verifications, and biometric authentication tokens. Any order placed under your verified phone number is considered authorized by you.",
      },
      {
        heading: "3. Ordering, Pricing & Delivery Execution",
        body: "Prices listed on YuDu reflect menu rates established by merchant partners inclusive of applicable GST. Delivery partners act as independent logistics contractors for last-mile delivery to your specified geo-coordinates.",
      },
      {
        heading: "4. Cancellation & Quality Guarantee",
        body: "Orders can be cancelled free of charge within 60 seconds of merchant confirmation. In case of cold food, packaging tampering, or missing items, reports must be submitted within 2 hours of delivery for immediate redressal.",
      },
    ],
  },
  {
    id: "privacy",
    category: "Privacy & Data",
    title: "Privacy Policy & Cookie Usage",
    badge: "Updated",
    description:
      "How we collect, store, and shield your live GPS location, saved addresses, contact data, and checkout traces.",
    effectiveDate: "Effective: Nov 10, 2024",
    readTime: "9 min read",
    icon: "lock-closed-outline",
    hasBadge: true,
    footerLeftIcon: "shield-checkmark-outline",
    footerLeftText: "Zero third-party data broker sharing",
    fullContent: [
      {
        heading: "1. Personal Information Collection",
        body: "We collect your name, phone number, delivery addresses, and precise GPS coordinates solely for the purpose of dispatching delivery partners and validating restaurant proximity.",
      },
      {
        heading: "2. Payment Data & PCI-DSS Standard",
        body: "YuDu does not store full credit/debit card numbers or CVVs. All card transactions and UPI authentications are processed through RBI-authorized payment gateways complying with PCI-DSS Tier 1 standards.",
      },
      {
        heading: "3. Data Shield & Third-Party Non-Disclosure",
        body: "Your personal data is never sold, leased, or transferred to third-party data brokers. Delivery drivers only receive masked phone numbers and localized delivery directions.",
      },
      {
        heading: "4. Your Privacy Rights & Data Erasure",
        body: "You have full rights under the Digital Personal Data Protection Act (DPDP) to inspect, export, or permanently erase your transaction history and account profiles at any time.",
      },
    ],
  },
  {
    id: "merchant-rules",
    category: "Terms of Service",
    title: "Merchant & Kitchen Standards",
    description:
      "Food preparation benchmarks, FSSAI compliance, fresh packaging mandates, and kitchen inspection criteria.",
    effectiveDate: "Effective: Oct 20, 2024",
    readTime: "6 min read",
    icon: "restaurant-outline",
    hasBadge: false,
    footerLeftIcon: "time-outline",
    footerLeftText: "Effective: Oct 20, 2024",
    fullContent: [
      {
        heading: "1. FSSAI & Food Hygiene Standards",
        body: "All participating kitchens on YuDu maintain valid FSSAI licenses and are subjected to random periodic kitchen cleanliness audits.",
      },
      {
        heading: "2. Tamper-Proof Packaging Mandate",
        body: "Merchants must utilize tamper-evident security tapes on all delivery packages to guarantee food freshness and prevent unauthorized contact.",
      },
    ],
  },
  {
    id: "refund-policy",
    category: "Privacy & Data",
    title: "Refunds & Grievance Redressal",
    description:
      "Cancellation eligibility windows, instant YuDu Pay wallet credit, and grievance officer escalation paths.",
    effectiveDate: "Effective: Nov 01, 2024",
    readTime: "5 min read",
    icon: "receipt-outline",
    hasBadge: false,
    footerLeftIcon: "shield-checkmark-outline",
    footerLeftText: "RBI & Consumer Protection Compliant",
    fullContent: [
      {
        heading: "1. Instant Wallet Refunds",
        body: "Refunds initiated to YuDu Pay wallet are credited within 60 seconds of dispute approval. Bank/UPI transfers are settled in 2 to 4 business days.",
      },
      {
        heading: "2. Grievance Officer Contact",
        body: "In accordance with consumer protection guidelines, our designated Grievance Officer can be contacted at grievance@yudufood.com for formal dispute escalation.",
      },
    ],
  },
];

const FILTER_TABS = ["All Documents", "Terms of Service", "Privacy & Data"];

export default function LegalPrivacyScreen({ navigation }) {
  const { cart, profile } = useShop();
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All Documents");

  // Reader Modal State
  const [selectedDoc, setSelectedDoc] = useState(null);

  // Download simulation state
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState("");

  // Data Export Modal State
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportSuccessMessage, setExportSuccessMessage] = useState("");

  // Deletion Confirmation Modal State
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  // Filter documents by search and tab
  const filteredDocuments = useMemo(() => {
    return DOCUMENTS.filter((doc) => {
      const matchesFilter =
        activeFilter === "All Documents" || doc.category === activeFilter;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.fullContent.some(
          (c) =>
            c.heading.toLowerCase().includes(q) ||
            c.body.toLowerCase().includes(q),
        );

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  // Handle PDF Archive Download
  const handleDownloadPDF = () => {
    setIsDownloading(true);
    setDownloadSuccess("");
    setTimeout(() => {
      setIsDownloading(false);
      setDownloadSuccess(
        "YuDu_Legal_Archive_v2.4.pdf downloaded to device storage.",
      );
      setTimeout(() => {
        setDownloadSuccess("");
      }, 5000);
    }, 1200);
  };

  // Handle Account Data Export Submit
  const handleDataExportSubmit = () => {
    setExportModalVisible(false);
    setExportSuccessMessage(
      `Data export initiated for ${profile?.email || "arun.kumar@gmail.com"}. An encrypted download link will be emailed within 24 hours.`,
    );
    setTimeout(() => {
      setExportSuccessMessage("");
    }, 6000);
  };

  // Handle Account Deletion Confirmation
  const handleDeleteAccountConfirm = () => {
    setDeleteModalVisible(false);
    Alert.alert(
      "Account Deletion Scheduled",
      "Your account deletion request has been registered. All personal data, saved payment methods, and transaction traces will be permanently erased in 7 days.",
      [
        {
          text: "OK",
          onPress: () =>
            navigation.reset({ index: 0, routes: [{ name: "Onboarding" }] }),
        },
      ],
    );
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
          <Text style={styles.pageTitle}>Legal & Privacy</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Card */}
        <LinearGradient
          colors={gradients.warm}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          {/* Decorative background shapes */}
          <View style={styles.heroCircleDecor1} />
          <View style={styles.heroCircleDecor2} />

          <View style={styles.heroContentRow}>
            <View style={styles.heroIconBox}>
              <Ionicons
                name="shield-checkmark"
                size={24}
                color={colors.white}
              />
            </View>

            <View style={styles.heroTextCol}>
              <View style={styles.complianceTag}>
                <View style={styles.tagDot} />
                <Text style={styles.complianceTagText}>COMPLIANCE & TRUST</Text>
              </View>

              <Text style={styles.heroTitle}>
                YUDU Terms, Policies & Privacy
              </Text>
              <Text style={styles.heroSubtitle}>
                Last updated: November 2024 • Version 2.4.1
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search clauses, refunds, OTPs..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {!!searchQuery && (
            <TouchableOpacity
              onPress={() => setSearchQuery("")}
              style={styles.clearBtn}
            >
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Pills */}
        <View style={styles.filterTabsRow}>
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.filterPill, isActive && styles.filterPillActive]}
                activeOpacity={0.7}
                onPress={() => setActiveFilter(tab)}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    isActive && styles.filterPillTextActive,
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Feedback message for download or export */}
        {!!downloadSuccess && (
          <View style={styles.feedbackBanner}>
            <Ionicons name="checkmark-circle" size={18} color={colors.teal} />
            <Text style={styles.feedbackBannerText}>{downloadSuccess}</Text>
          </View>
        )}
        {!!exportSuccessMessage && (
          <View style={styles.feedbackBanner}>
            <Ionicons name="mail-outline" size={18} color={colors.teal} />
            <Text style={styles.feedbackBannerText}>
              {exportSuccessMessage}
            </Text>
          </View>
        )}

        {/* Document Categories Header */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>DOCUMENT CATEGORIES</Text>
          <Text style={styles.sectionHeaderRightCount}>
            4 Binding Agreements
          </Text>
        </View>

        {/* Document Cards */}
        {filteredDocuments.map((doc) => (
          <TouchableOpacity
            key={doc.id}
            style={styles.documentCard}
            activeOpacity={0.75}
            onPress={() => setSelectedDoc(doc)}
          >
            {/* Top row with icon, title, badge, chevron */}
            <View style={styles.docHeaderRow}>
              <View style={styles.docIconBox}>
                <Ionicons name={doc.icon} size={20} color={colors.orange} />
              </View>

              <View style={styles.docTitleCol}>
                <View style={styles.docTitleRow}>
                  <Text style={styles.docTitleText}>{doc.title}</Text>
                  {doc.hasBadge && (
                    <View style={styles.updatedBadge}>
                      <Text style={styles.updatedBadgeText}>{doc.badge}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.docDescText}>{doc.description}</Text>
              </View>

              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </View>

            {/* Divider */}
            <View style={styles.docDivider} />

            {/* Footer Row */}
            <View style={styles.docFooterRow}>
              <View style={styles.docFooterLeft}>
                <Ionicons
                  name={doc.footerLeftIcon}
                  size={15}
                  color={colors.teal}
                />
                <Text style={styles.docFooterLeftText}>
                  {doc.footerLeftText}
                </Text>
              </View>

              <View style={styles.readTimeBadge}>
                <Text style={styles.readTimeText}>{doc.readTime}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {filteredDocuments.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="document-text-outline"
              size={36}
              color={colors.muted}
            />
            <Text style={styles.emptyTitle}>No matching documents found</Text>
            <Text style={styles.emptySub}>
              Try searching for another keyword or clause.
            </Text>
          </View>
        )}

        {/* Action Buttons Section */}
        <View style={styles.actionButtonsCol}>
          {/* Solid Button: Download PDF Archive */}
          <TouchableOpacity
            style={styles.downloadSolidBtn}
            activeOpacity={0.85}
            onPress={handleDownloadPDF}
            disabled={isDownloading}
          >
            <Ionicons
              name={isDownloading ? "hourglass-outline" : "download-outline"}
              size={19}
              color={colors.white}
            />
            <Text style={styles.downloadSolidBtnText}>
              {isDownloading
                ? "Preparing Archive PDF..."
                : "Download PDF Archive (All Terms)"}
            </Text>
          </TouchableOpacity>

          {/* Secondary Button: Request Account Data & Export */}
          <TouchableOpacity
            style={styles.exportOutlineBtn}
            activeOpacity={0.8}
            onPress={() => setExportModalVisible(true)}
          >
            <Ionicons
              name="checkmark-outline"
              size={19}
              color={colors.orange}
            />
            <Text style={styles.exportOutlineBtnText}>
              Request Account Data & Export
            </Text>
          </TouchableOpacity>

          {/* Danger Link: Request Account Deletion & Data Erasure */}
          <TouchableOpacity
            style={styles.deletionBtnRow}
            activeOpacity={0.7}
            onPress={() => setDeleteModalVisible(true)}
          >
            <Ionicons
              name="trash-outline"
              size={17}
              color={colors.watermelon}
            />
            <Text style={styles.deletionBtnText}>
              Request Account Deletion & Data Erasure
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Document Reader Modal */}
      <Modal
        visible={!!selectedDoc}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedDoc(null)}
      >
        <View style={styles.readerModalOverlay}>
          <View style={styles.readerModalCard}>
            {/* Modal Header */}
            <View style={styles.readerHeader}>
              <View style={styles.readerHeaderLeft}>
                <Text style={styles.readerCategoryText}>
                  {selectedDoc?.category?.toUpperCase()}
                </Text>
                <Text style={styles.readerTitleText}>{selectedDoc?.title}</Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setSelectedDoc(null)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color={colors.ink} />
              </TouchableOpacity>
            </View>

            {/* Scrollable Document Content */}
            <ScrollView
              style={styles.readerScroll}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.readerMetaRow}>
                {selectedDoc?.effectiveDate} • {selectedDoc?.readTime}
              </Text>

              {selectedDoc?.fullContent.map((section, idx) => (
                <View key={idx} style={styles.readerSection}>
                  <Text style={styles.readerSectionHeading}>
                    {section.heading}
                  </Text>
                  <Text style={styles.readerSectionBody}>{section.body}</Text>
                </View>
              ))}

              <View style={styles.readerFooterNote}>
                <Ionicons
                  name="shield-checkmark"
                  size={16}
                  color={colors.teal}
                />
                <Text style={styles.readerFooterNoteText}>
                  This agreement is legally recognized and encrypted under YuDu
                  Food Fresh consumer protection governance.
                </Text>
              </View>
            </ScrollView>

            {/* Done button */}
            <TouchableOpacity
              style={styles.readerDoneBtn}
              onPress={() => setSelectedDoc(null)}
              activeOpacity={0.8}
            >
              <Text style={styles.readerDoneBtnText}>Close Document</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Data Export Modal */}
      <Modal
        visible={exportModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setExportModalVisible(false)}
      >
        <View style={styles.centerModalOverlay}>
          <View style={styles.centerModalCard}>
            <View style={styles.modalIconTopWrap}>
              <Ionicons
                name="cloud-download-outline"
                size={28}
                color={colors.orange}
              />
            </View>

            <Text style={styles.centerModalTitle}>Request Account Data</Text>
            <Text style={styles.centerModalBody}>
              We will compile an encrypted archive of your complete YuDu
              profile, order history, invoices, and saved preferences. The
              package will be sent to:
            </Text>

            <View style={styles.emailPreviewBox}>
              <Ionicons name="mail" size={16} color={colors.orange} />
              <Text style={styles.emailPreviewText}>
                {profile?.email || "arun.kumar@gmail.com"}
              </Text>
            </View>

            <View style={styles.centerModalActions}>
              <TouchableOpacity
                style={styles.modalSecondaryBtn}
                onPress={() => setExportModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalSecondaryBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalPrimaryBtn}
                onPress={handleDataExportSubmit}
                activeOpacity={0.8}
              >
                <Text style={styles.modalPrimaryBtnText}>Confirm Export</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Account Deletion Confirmation Modal */}
      <Modal
        visible={deleteModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.centerModalOverlay}>
          <View style={styles.centerModalCard}>
            <View
              style={[
                styles.modalIconTopWrap,
                { backgroundColor: colors.cream, borderColor: colors.coral },
              ]}
            >
              <Ionicons
                name="alert-circle-outline"
                size={28}
                color={colors.watermelon}
              />
            </View>

            <Text
              style={[styles.centerModalTitle, { color: colors.watermelon }]}
            >
              Delete YuDu Account?
            </Text>
            <Text style={styles.centerModalBody}>
              This will permanently erase your profile, delivery addresses,
              active YuDu Gold benefits, and order records. This action cannot
              be undone.
            </Text>

            <View style={styles.centerModalActions}>
              <TouchableOpacity
                style={styles.modalSecondaryBtn}
                onPress={() => setDeleteModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalSecondaryBtnText}>Keep Account</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalPrimaryBtn,
                  { backgroundColor: colors.watermelon },
                ]}
                onPress={handleDeleteAccountConfirm}
                activeOpacity={0.8}
              >
                <Text style={styles.modalPrimaryBtnText}>
                  Delete Permanently
                </Text>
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

  // Hero Card
  heroCard: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    position: "relative",
    overflow: "hidden",
  },
  heroCircleDecor1: {
    position: "absolute",
    right: -20,
    top: -20,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: colors.white,
    opacity: 0.08,
  },
  heroCircleDecor2: {
    position: "absolute",
    right: 40,
    bottom: -30,
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.white,
    opacity: 0.06,
  },
  heroContentRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.orangeDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTextCol: {
    flex: 1,
    marginLeft: 14,
  },
  complianceTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.orangeDeep,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 6,
  },
  tagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.aqua,
    marginRight: 6,
  },
  complianceTagText: {
    fontSize: 9,
    fontWeight: "800",
    color: colors.white,
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.white,
    lineHeight: 22,
  },
  heroSubtitle: {
    fontSize: 11,
    color: colors.cream,
    marginTop: 4,
  },

  // Search Bar
  searchBar: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: colors.ink,
  },
  clearBtn: {
    padding: 4,
  },

  // Filter Pills
  filterTabsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 18,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterPillActive: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.ink,
  },
  filterPillTextActive: {
    color: colors.white,
    fontWeight: "800",
  },

  // Feedback Banner
  feedbackBanner: {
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
  feedbackBannerText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.tealDeep,
    flex: 1,
  },

  // Section Header
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  sectionHeaderTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 0.6,
  },
  sectionHeaderRightCount: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.orange,
  },

  // Document Card
  documentCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 12,
  },
  docHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  docIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  docTitleCol: {
    flex: 1,
    marginHorizontal: 12,
  },
  docTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  docTitleText: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.ink,
  },
  updatedBadge: {
    backgroundColor: colors.cream,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.teal,
  },
  updatedBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.teal,
  },
  docDescText: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
    lineHeight: 17,
  },
  docDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  docFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  docFooterLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  docFooterLeftText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.ink,
  },
  readTimeBadge: {
    backgroundColor: colors.soft,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  readTimeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.orange,
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 36,
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.ink,
    marginTop: 8,
  },
  emptySub: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },

  // Action Buttons
  actionButtonsCol: {
    marginTop: 8,
    gap: 12,
  },
  downloadSolidBtn: {
    backgroundColor: colors.orange,
    height: 50,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  downloadSolidBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.white,
  },
  exportOutlineBtn: {
    backgroundColor: colors.white,
    height: 50,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.orange,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  exportOutlineBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.orange,
  },
  deletionBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
  },
  deletionBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.watermelon,
  },

  bottomSpacer: {
    height: 24,
  },

  // Reader Modal
  readerModalOverlay: {
    flex: 1,
    backgroundColor: colors.ink,
    opacity: 0.98,
    justifyContent: "flex-end",
  },
  readerModalCard: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "85%",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
  },
  readerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  readerHeaderLeft: {
    flex: 1,
  },
  readerCategoryText: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.orange,
    letterSpacing: 0.5,
  },
  readerTitleText: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.ink,
    marginTop: 2,
  },
  modalCloseCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  readerScroll: {
    paddingVertical: 16,
  },
  readerMetaRow: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: "700",
    marginBottom: 16,
  },
  readerSection: {
    marginBottom: 16,
  },
  readerSectionHeading: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.ink,
    marginBottom: 6,
  },
  readerSectionBody: {
    fontSize: 13,
    color: colors.ink,
    lineHeight: 19,
  },
  readerFooterNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.cream,
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 20,
  },
  readerFooterNoteText: {
    fontSize: 11,
    color: colors.tealDeep,
    flex: 1,
    lineHeight: 16,
  },
  readerDoneBtn: {
    backgroundColor: colors.orange,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  readerDoneBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.white,
  },

  // Center Modals
  centerModalOverlay: {
    flex: 1,
    backgroundColor: colors.ink,
    opacity: 0.98,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  centerModalCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 22,
    width: "100%",
    alignItems: "center",
  },
  modalIconTopWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.vanilla,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  centerModalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.ink,
    marginBottom: 8,
  },
  centerModalBody: {
    fontSize: 13,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 14,
  },
  emailPreviewBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.soft,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
    width: "100%",
    justifyContent: "center",
  },
  emailPreviewText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.ink,
  },
  centerModalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  modalSecondaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSecondaryBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.ink,
  },
  modalPrimaryBtn: {
    flex: 1.2,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  modalPrimaryBtnText: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.white,
  },
});
