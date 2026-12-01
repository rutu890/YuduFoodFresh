import React, { useState, useMemo, useRef } from "react";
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
  Linking,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { colors, gradients } from "../constants/colors";
import BottomTabBar from "../components/BottomTabBar";
import { useShop } from "../context/ShopContext";

const FAQS = [
  {
    id: "faq-1",
    question: "What should I do if my food arrived cold or damaged?",
    answer:
      'We sincerely apologize if your food did not arrive in top condition. Please report the issue within 2 hours of delivery using the "Issue with food quality" button above. You can share details, and our automated care team will initiate an instant replacement or refund to your YuDu Pay wallet within 15 minutes.',
  },
  {
    id: "faq-2",
    question: "Can I change my delivery drop address after dispatch?",
    answer:
      'Once the delivery partner has picked up your meal, minor address adjustments within 500 meters can be coordinated directly with your driver. For larger rerouting, please use the "Start Live Chat" button immediately so our dispatch team can redirect your order.',
  },
  {
    id: "faq-3",
    question: "How long do refunds take to reflect in my bank account?",
    answer:
      "Refunds credited to your YuDu Pay balance are instantaneous and immediately usable on future orders. UPI, debit card, and net-banking refunds are typically processed within 2 to 4 business days depending on your bank clearing cycles.",
  },
  {
    id: "faq-4",
    question: "Can I cancel an order after the kitchen starts cooking?",
    answer:
      "Orders can be cancelled free of charge within 60 seconds of placing. Once the restaurant kitchen has accepted and started food preparation, cancellations are subject to kitchen compensation fees to prevent food wastage.",
  },
];

const TOPICS = [
  {
    id: "topic-orders",
    title: "Orders & Tracking Issues",
    subtitle: "Live updates, delayed delivery, cancellations",
    icon: "car-outline",
    iconColor: colors.orange,
    content:
      "YuDu provides real-time GPS tracking for all orders once dispatched from the kitchen. If your driver experiences unforeseen traffic, the ETA adjusts dynamically. For delays exceeding 20 minutes beyond ETA, you are eligible for an automated YuDu Late Delivery credit.",
    actionLabel: "Track Active Delivery",
    actionRoute: "OrderTracking",
  },
  {
    id: "topic-coupons",
    title: "Coupons, Offers & Discounts",
    subtitle: "Promo codes not applying, cashback issues",
    icon: "pricetag-outline",
    iconColor: colors.watermelon,
    content:
      "Coupons can be applied at checkout before completing payment. Ensure minimum order thresholds are met. Cashback is credited to your YuDu Pay balance within 2 hours of delivery and does not expire.",
    actionLabel: "View Current Offers",
    actionRoute: "Offers",
  },
];

const QUICK_CHAT_OPTIONS = [
  "Where is my order right now?",
  "Food was cold upon arrival",
  "Missing item from combo",
  "I need to talk to a human agent",
];

const ORDER_ITEMS_CHECKLIST = [
  { id: "item-1", name: "Chicken Dum Biryani (Full)", price: 240 },
  { id: "item-2", name: "Extra Mirchi Ka Salan & Raita", price: 45 },
  { id: "item-3", name: "Gulab Jamun (2 pcs)", price: 44 },
];

export default function HelpCenterScreen({ navigation }) {
  const { cart, profile } = useShop();
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const userName = profile?.name ? profile.name.split(" ")[0] : "Arjun";

  const [searchQuery, setSearchQuery] = useState("");
  const [expandedFaqId, setExpandedFaqId] = useState(null);

  // Live Chat State
  const chatScrollRef = useRef(null);
  const [chatModalVisible, setChatModalVisible] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      id: "m1",
      sender: "bot",
      text: `Hello ${userName}! I am YuDu's Care Assistant. How can I assist you with your orders or account today?`,
      time: "Just now",
    },
  ]);
  const [typedMessage, setTypedMessage] = useState("");

  // Call Support Modal State
  const [callModalVisible, setCallModalVisible] = useState(false);

  // Food Quality Issue Modal State
  const [qualityModalVisible, setQualityModalVisible] = useState(false);
  const [selectedQualityReason, setSelectedQualityReason] = useState(
    "Food arrived cold / not fresh",
  );
  const [selectedQualityResolution, setSelectedQualityResolution] = useState(
    "Instant ₹150 credit to YuDu Pay",
  );

  // Missing Items Modal State
  const [missingModalVisible, setMissingModalVisible] = useState(false);
  const [missingItemIds, setMissingItemIds] = useState(["item-3"]);

  // Delivery Partner Report Modal State
  const [partnerModalVisible, setPartnerModalVisible] = useState(false);
  const [selectedPartnerReason, setSelectedPartnerReason] = useState(
    "Refused doorstep delivery",
  );
  const [partnerNotes, setPartnerNotes] = useState("");

  // Invoice Modal State
  const [invoiceModalVisible, setInvoiceModalVisible] = useState(false);

  // Topic Guide Modal State
  const [topicModalDoc, setTopicModalDoc] = useState(null);

  // Toast / Feedback banner message
  const [feedbackBanner, setFeedbackBanner] = useState("");

  const showToast = (message) => {
    setFeedbackBanner(message);
    setTimeout(() => {
      setFeedbackBanner("");
    }, 5000);
  };

  // Filter FAQs and Topics by search
  const filteredFaqs = useMemo(() => {
    if (!searchQuery.trim()) return FAQS;
    const q = searchQuery.toLowerCase().trim();
    return FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const filteredTopics = useMemo(() => {
    if (!searchQuery.trim()) return TOPICS;
    const q = searchQuery.toLowerCase().trim();
    return TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const toggleFaq = (id) => {
    setExpandedFaqId((prev) => (prev === id ? null : id));
  };

  // Live Chat send handler
  const handleSendMessage = (textToSend) => {
    const text = (textToSend || typedMessage).trim();
    if (!text) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
      time: "Just now",
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setTypedMessage("");
    setIsBotTyping(true);

    setTimeout(() => {
      let replyText =
        "Thank you for reaching out. Our support agent has received your query and is reviewing your order details.";

      const lower = text.toLowerCase();
      if (
        lower.includes("where") ||
        lower.includes("track") ||
        lower.includes("status")
      ) {
        replyText =
          "Your active delivery is on schedule with delivery partner Ramesh. Estimated arrival is in 12 minutes.";
      } else if (
        lower.includes("cold") ||
        lower.includes("spilled") ||
        lower.includes("quality")
      ) {
        replyText =
          "We sincerely apologize for the quality issue. We have logged a ticket for Nizam Dum House and initiated a ₹150 credit to your YuDu Pay balance.";
      } else if (lower.includes("missing") || lower.includes("item")) {
        replyText =
          'Please select the missing items using the "Missing items" option under Need Help With Last Order for an instant refund.';
      } else if (lower.includes("human") || lower.includes("agent")) {
        replyText =
          "Connecting you to a Senior Care Specialist... Agent Priya has joined the conversation and is reviewing your account.";
      }

      const botReply = {
        id: `b-${Date.now()}`,
        sender: "bot",
        text: replyText,
        time: "Just now",
      };
      setChatMessages((prev) => [...prev, botReply]);
      setIsBotTyping(false);
    }, 700);
  };

  // Call support dialer
  const handleInitiateCall = () => {
    setCallModalVisible(false);
    const phoneNumber = "tel:180098382273";
    Linking.canOpenURL(phoneNumber)
      .then((supported) => {
        if (supported) {
          Linking.openURL(phoneNumber);
        } else {
          Alert.alert(
            "Dialing YuDu Care Helpline",
            "Toll-free number: 1800-9838-2273 (1800-YUDU-CARE). Dedicated agents available 24×7.",
          );
        }
      })
      .catch(() => {
        Alert.alert(
          "Dialing YuDu Care Helpline",
          "Toll-free number: 1800-9838-2273 (1800-YUDU-CARE).",
        );
      });
  };

  // Missing items selection toggle
  const toggleMissingItem = (id) => {
    setMissingItemIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const missingRefundTotal = useMemo(() => {
    return ORDER_ITEMS_CHECKLIST.filter((i) =>
      missingItemIds.includes(i.id),
    ).reduce((sum, item) => sum + item.price, 0);
  }, [missingItemIds]);

  // Submit missing items refund
  const handleSubmitMissingRefund = () => {
    if (missingItemIds.length === 0) {
      Alert.alert(
        "Selection Required",
        "Please select at least one missing item.",
      );
      return;
    }
    setMissingModalVisible(false);
    showToast(
      `₹${missingRefundTotal} refund has been instantly credited to your YuDu Pay wallet.`,
    );
  };

  // Submit food quality issue
  const handleSubmitQualityIssue = () => {
    setQualityModalVisible(false);
    showToast(
      `Report submitted for "${selectedQualityReason}". ${selectedQualityResolution} processed.`,
    );
  };

  // Submit partner report
  const handleSubmitPartnerReport = () => {
    setPartnerModalVisible(false);
    setPartnerNotes("");
    showToast(
      "Delivery partner report registered. Our dispatch manager has initiated a quality check.",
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
          <Text style={styles.pageTitle}>Help Center</Text>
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
          <View style={styles.heroTopRow}>
            <View style={styles.heroTextWrap}>
              <Text style={styles.heroTitle}>
                How can we help you, {userName}?
              </Text>
              <Text style={styles.heroSubtitle}>
                Instant resolution for recent deliveries & orders
              </Text>
            </View>
          </View>

          {/* Search Bar inside Hero Card */}
          <View style={styles.heroSearchBar}>
            <Ionicons name="search-outline" size={18} color={colors.muted} />
            <TextInput
              style={styles.heroSearchInput}
              placeholder="Search for issues, orders, refunds..."
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {!!searchQuery && (
              <TouchableOpacity
                onPress={() => setSearchQuery("")}
                style={styles.searchClearBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="close-circle" size={18} color={colors.muted} />
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>

        {/* Feedback message banner */}
        {!!feedbackBanner && (
          <View style={styles.feedbackBanner}>
            <Ionicons name="checkmark-circle" size={18} color={colors.teal} />
            <Text style={styles.feedbackBannerText}>{feedbackBanner}</Text>
          </View>
        )}

        {/* Action Cards: Live Chat & Call Support */}
        <View style={styles.actionCardsRow}>
          {/* Card 1: Start Live Chat */}
          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.75}
            onPress={() => setChatModalVisible(true)}
          >
            <View style={styles.actionCardTop}>
              <View style={styles.actionIconCircle}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={20}
                  color={colors.orange}
                />
              </View>
              <View style={styles.cardBadge}>
                <Text style={styles.cardBadgeText}>2m avg</Text>
              </View>
            </View>

            <Text style={styles.actionCardTitle}>Start Live Chat</Text>
            <Text style={styles.actionCardSubtitle}>Talk with care agent</Text>

            <View style={styles.actionLinkRow}>
              <Text style={styles.actionLinkText}>Connect now</Text>
              <Ionicons
                name="chevron-forward"
                size={14}
                color={colors.orange}
              />
            </View>
          </TouchableOpacity>

          {/* Card 2: Call Support */}
          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.75}
            onPress={() => setCallModalVisible(true)}
          >
            <View style={styles.actionCardTop}>
              <View
                style={[
                  styles.actionIconCircle,
                  { backgroundColor: colors.soft },
                ]}
              >
                <Ionicons name="call-outline" size={20} color={colors.blue} />
              </View>
              <View
                style={[
                  styles.cardBadge,
                  { backgroundColor: colors.soft, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.cardBadgeText, { color: colors.muted }]}>
                  Toll Free
                </Text>
              </View>
            </View>

            <Text style={styles.actionCardTitle}>Call Support</Text>
            <Text style={styles.actionCardSubtitle}>1800-YUDU-CARE</Text>

            <View style={styles.actionLinkRow}>
              <Text style={styles.actionLinkText}>Call team</Text>
              <Ionicons
                name="chevron-forward"
                size={14}
                color={colors.orange}
              />
            </View>
          </TouchableOpacity>
        </View>

        {/* Section: NEED HELP WITH LAST ORDER? */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>
            NEED HELP WITH LAST ORDER?
          </Text>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.navigate("MyOrders")}
          >
            <Text style={styles.sectionHeaderAction}>View Past Orders</Text>
          </TouchableOpacity>
        </View>

        {/* Last Order Card */}
        <View style={styles.lastOrderCard}>
          <View style={styles.orderTopRow}>
            <View style={styles.orderStoreIconBox}>
              <Ionicons
                name="restaurant-outline"
                size={20}
                color={colors.orange}
              />
            </View>

            <View style={styles.orderTitleCol}>
              <Text style={styles.orderStoreName}>Nizam Dum House</Text>
              <Text style={styles.orderMetaText}>
                ₹329 • Delivered today, 1:45 PM
              </Text>
            </View>

            <View style={styles.deliveredPill}>
              <Text style={styles.deliveredPillText}>Delivered</Text>
            </View>
          </View>

          {/* 2x2 Issue Action Chips */}
          <View style={styles.chipsGrid}>
            <TouchableOpacity
              style={styles.issueChip}
              activeOpacity={0.7}
              onPress={() => setQualityModalVisible(true)}
            >
              <Ionicons
                name="restaurant-outline"
                size={15}
                color={colors.muted}
              />
              <Text style={styles.issueChipText}>Issue with food quality</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.issueChip}
              activeOpacity={0.7}
              onPress={() => setMissingModalVisible(true)}
            >
              <Ionicons name="cube-outline" size={15} color={colors.muted} />
              <Text style={styles.issueChipText}>Missing items</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.issueChip}
              activeOpacity={0.7}
              onPress={() => setPartnerModalVisible(true)}
            >
              <Ionicons name="bicycle-outline" size={15} color={colors.muted} />
              <Text style={styles.issueChipText}>Report delivery partner</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.issueChip}
              activeOpacity={0.7}
              onPress={() => setInvoiceModalVisible(true)}
            >
              <Ionicons name="receipt-outline" size={15} color={colors.muted} />
              <Text style={styles.issueChipText}>Invoice copy</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Section: EXPLORE ALL TOPICS */}
        <Text style={styles.sectionHeaderSingle}>EXPLORE ALL TOPICS</Text>

        <View style={styles.cardContainer}>
          {filteredTopics.map((topic, index) => {
            const isLast = index === filteredTopics.length - 1;
            return (
              <TouchableOpacity
                key={topic.id}
                style={[styles.topicRow, !isLast && styles.rowDivider]}
                activeOpacity={0.7}
                onPress={() => setTopicModalDoc(topic)}
              >
                <View
                  style={[
                    styles.topicIconBox,
                    { backgroundColor: colors.cream },
                  ]}
                >
                  <Ionicons
                    name={topic.icon}
                    size={19}
                    color={topic.iconColor}
                  />
                </View>

                <View style={styles.topicTextCol}>
                  <Text style={styles.topicTitleText}>{topic.title}</Text>
                  <Text style={styles.topicSubtitleText}>{topic.subtitle}</Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.muted}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section: TOP QUESTIONS */}
        <Text style={styles.sectionHeaderSingle}>TOP QUESTIONS</Text>

        <View style={styles.faqCol}>
          {filteredFaqs.map((faq) => {
            const isExpanded = expandedFaqId === faq.id;

            return (
              <View key={faq.id} style={styles.faqCard}>
                <TouchableOpacity
                  style={styles.faqHeader}
                  activeOpacity={0.7}
                  onPress={() => toggleFaq(faq.id)}
                >
                  <Text style={styles.faqQuestionText}>{faq.question}</Text>
                  <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={colors.muted}
                  />
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.faqBody}>
                    <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                  </View>
                )}
              </View>
            );
          })}

          {filteredFaqs.length === 0 && (
            <View style={styles.emptyFaqBox}>
              <Ionicons name="search-outline" size={32} color={colors.muted} />
              <Text style={styles.emptyFaqTitle}>
                No matching questions found
              </Text>
              <Text style={styles.emptyFaqSub}>
                Try another search or connect with our Live Chat support team.
              </Text>
              <TouchableOpacity
                style={styles.emptyContactBtn}
                activeOpacity={0.8}
                onPress={() => setChatModalVisible(true)}
              >
                <Text style={styles.emptyContactBtnText}>Start Live Chat</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Live Chat Modal */}
      <Modal
        visible={chatModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setChatModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.chatModalOverlay}
        >
          <View style={styles.chatModalCard}>
            {/* Chat Header */}
            <View style={styles.chatHeader}>
              <View style={styles.chatHeaderLeft}>
                <View style={styles.chatAvatar}>
                  <Ionicons name="headset" size={18} color={colors.white} />
                </View>
                <View>
                  <Text style={styles.chatHeaderName}>YuDu Care Assistant</Text>
                  <View style={styles.chatOnlineRow}>
                    <View style={styles.onlineDot} />
                    <Text style={styles.onlineText}>
                      {isBotTyping
                        ? "Typing response..."
                        : "Online • Instant Resolution"}
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity
                onPress={() => setChatModalVisible(false)}
                style={styles.modalCloseBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color={colors.ink} />
              </TouchableOpacity>
            </View>

            {/* Chat Messages */}
            <ScrollView
              ref={chatScrollRef}
              style={styles.chatMessagesScroll}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() =>
                chatScrollRef.current?.scrollToEnd({ animated: true })
              }
            >
              {chatMessages.map((msg) => {
                const isUser = msg.sender === "user";
                return (
                  <View
                    key={msg.id}
                    style={[
                      styles.chatBubbleWrap,
                      isUser ? styles.chatBubbleRight : styles.chatBubbleLeft,
                    ]}
                  >
                    <View
                      style={[
                        styles.chatBubble,
                        isUser ? styles.userBubble : styles.botBubble,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chatBubbleText,
                          isUser ? styles.userBubbleText : styles.botBubbleText,
                        ]}
                      >
                        {msg.text}
                      </Text>
                    </View>
                    <Text style={styles.chatTimestamp}>{msg.time}</Text>
                  </View>
                );
              })}

              {/* Compact Order Reference Card inside Chat */}
              <View style={styles.chatOrderRefCard}>
                <View style={styles.chatOrderRefIconBox}>
                  <Ionicons
                    name="restaurant-outline"
                    size={13}
                    color={colors.orange}
                  />
                </View>
                <View style={styles.chatOrderRefTextCol}>
                  <Text style={styles.chatOrderRefName}>Nizam Dum House</Text>
                  <Text style={styles.chatOrderRefMeta}>
                    ₹329 • Delivered today
                  </Text>
                </View>
                <View style={styles.chatOrderRefBadge}>
                  <Text style={styles.chatOrderRefBadgeText}>Delivered</Text>
                </View>
              </View>

              {isBotTyping && (
                <View style={[styles.chatBubbleWrap, styles.chatBubbleLeft]}>
                  <View
                    style={[
                      styles.chatBubble,
                      styles.botBubble,
                      styles.typingBubble,
                    ]}
                  >
                    <Text style={styles.typingDotsText}>•••</Text>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Quick Inquiry Options Cards (Reduced Size) */}
            <View style={styles.quickOptionsContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickOptionsScroll}
              >
                {QUICK_CHAT_OPTIONS.map((opt, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.quickOptionChip}
                    onPress={() => handleSendMessage(opt)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.quickOptionChipText}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Input Bar */}
            <View style={styles.chatInputBar}>
              <TextInput
                style={styles.chatTextInput}
                placeholder="Type your message..."
                placeholderTextColor={colors.muted}
                value={typedMessage}
                onChangeText={setTypedMessage}
                onSubmitEditing={() => handleSendMessage()}
              />
              <TouchableOpacity
                style={styles.chatSendBtn}
                onPress={() => handleSendMessage()}
                activeOpacity={0.8}
              >
                <Ionicons name="send" size={17} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Call Support Modal */}
      <Modal
        visible={callModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setCallModalVisible(false)}
      >
        <View style={styles.centerModalOverlay}>
          <View style={styles.centerModalCard}>
            <View style={styles.callIconBubble}>
              <Ionicons name="call" size={28} color={colors.orange} />
            </View>

            <Text style={styles.callModalTitle}>Call YuDu Care</Text>
            <Text style={styles.callModalSubtitle}>
              Speak directly with an order specialist for urgent assistance
              regarding active orders.
            </Text>

            <View style={styles.tollFreeBadge}>
              <Text style={styles.tollFreeNumber}>1800-9838-2273</Text>
              <Text style={styles.tollFreeSub}>
                Toll-Free Helpline (1800-YUDU-CARE)
              </Text>
            </View>

            <View style={styles.centerModalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setCallModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalCallBtn}
                onPress={handleInitiateCall}
                activeOpacity={0.8}
              >
                <Ionicons name="call" size={16} color={colors.white} />
                <Text style={styles.modalCallBtnText}>Call Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Food Quality Issue Modal */}
      <Modal
        visible={qualityModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setQualityModalVisible(false)}
      >
        <View style={styles.readerModalOverlay}>
          <View style={styles.readerModalCard}>
            <View style={styles.readerHeader}>
              <View>
                <Text style={styles.modalCategoryLabel}>
                  NIZAM DUM HOUSE • ₹329
                </Text>
                <Text style={styles.readerTitleText}>
                  Issue With Food Quality
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setQualityModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color={colors.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSectionLabel}>WHAT WAS THE PROBLEM?</Text>
            <View style={styles.optionsCol}>
              {[
                "Food arrived cold / not fresh",
                "Packaging damaged or sauce spilled",
                "Taste / hygiene substandard",
                "Incorrect cooking instructions followed",
              ].map((reason) => {
                const isSelected = selectedQualityReason === reason;
                return (
                  <TouchableOpacity
                    key={reason}
                    style={[
                      styles.radioRow,
                      isSelected && styles.radioRowActive,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedQualityReason(reason)}
                  >
                    <View
                      style={[
                        styles.radioCircle,
                        isSelected && styles.radioCircleActive,
                      ]}
                    >
                      {isSelected && <View style={styles.radioDot} />}
                    </View>
                    <Text style={styles.radioLabelText}>{reason}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.modalSectionLabel}>PREFERRED RESOLUTION</Text>
            <View style={styles.optionsCol}>
              {[
                "Instant ₹150 credit to YuDu Pay",
                "Free replacement order dispatched",
              ].map((res) => {
                const isSelected = selectedQualityResolution === res;
                return (
                  <TouchableOpacity
                    key={res}
                    style={[
                      styles.radioRow,
                      isSelected && styles.radioRowActive,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedQualityResolution(res)}
                  >
                    <View
                      style={[
                        styles.radioCircle,
                        isSelected && styles.radioCircleActive,
                      ]}
                    >
                      {isSelected && <View style={styles.radioDot} />}
                    </View>
                    <Text style={styles.radioLabelText}>{res}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.readerDoneBtn}
              onPress={handleSubmitQualityIssue}
              activeOpacity={0.8}
            >
              <Text style={styles.readerDoneBtnText}>Submit Quality Claim</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Missing Items Modal */}
      <Modal
        visible={missingModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setMissingModalVisible(false)}
      >
        <View style={styles.readerModalOverlay}>
          <View style={styles.readerModalCard}>
            <View style={styles.readerHeader}>
              <View>
                <Text style={styles.modalCategoryLabel}>
                  SELECT MISSING ITEMS
                </Text>
                <Text style={styles.readerTitleText}>Missing Items Refund</Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setMissingModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color={colors.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalExplainerText}>
              Select the items that were missing from your delivery bag. We will
              credit the full item amount to your wallet immediately.
            </Text>

            <View style={styles.checklistCol}>
              {ORDER_ITEMS_CHECKLIST.map((item) => {
                const isChecked = missingItemIds.includes(item.id);
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.checklistItem,
                      isChecked && styles.checklistItemActive,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => toggleMissingItem(item.id)}
                  >
                    <View
                      style={[
                        styles.checkboxSquare,
                        isChecked && styles.checkboxSquareActive,
                      ]}
                    >
                      {isChecked && (
                        <Ionicons
                          name="checkmark"
                          size={14}
                          color={colors.white}
                        />
                      )}
                    </View>
                    <Text style={styles.checklistItemName}>{item.name}</Text>
                    <Text style={styles.checklistItemPrice}>₹{item.price}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.refundSummaryRow}>
              <Text style={styles.refundSummaryLabel}>
                Instant Refund Amount:
              </Text>
              <Text style={styles.refundSummaryValue}>
                ₹{missingRefundTotal}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.readerDoneBtn,
                missingItemIds.length === 0 && styles.disabledBtn,
              ]}
              disabled={missingItemIds.length === 0}
              onPress={handleSubmitMissingRefund}
              activeOpacity={0.8}
            >
              <Text style={styles.readerDoneBtnText}>
                {missingItemIds.length === 0
                  ? "Select Items"
                  : `Claim ₹${missingRefundTotal} Refund to YuDu Pay`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Report Delivery Partner Modal */}
      <Modal
        visible={partnerModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setPartnerModalVisible(false)}
      >
        <View style={styles.readerModalOverlay}>
          <View style={styles.readerModalCard}>
            <View style={styles.readerHeader}>
              <View>
                <Text style={styles.modalCategoryLabel}>
                  DRIVER: RAMESH K. (4.8 ★)
                </Text>
                <Text style={styles.readerTitleText}>
                  Report Delivery Partner
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setPartnerModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color={colors.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSectionLabel}>WHAT WENT WRONG?</Text>
            <View style={styles.optionsCol}>
              {[
                "Refused doorstep delivery",
                "Driver was unprofessional or rude",
                "Delivered order to wrong flat/gate",
                "Careless handling of package",
              ].map((reason) => {
                const isSelected = selectedPartnerReason === reason;
                return (
                  <TouchableOpacity
                    key={reason}
                    style={[
                      styles.radioRow,
                      isSelected && styles.radioRowActive,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedPartnerReason(reason)}
                  >
                    <View
                      style={[
                        styles.radioCircle,
                        isSelected && styles.radioCircleActive,
                      ]}
                    >
                      {isSelected && <View style={styles.radioDot} />}
                    </View>
                    <Text style={styles.radioLabelText}>{reason}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.modalSectionLabel}>
              ADDITIONAL DETAILS (OPTIONAL)
            </Text>
            <TextInput
              style={styles.commentsInput}
              placeholder="Provide any details to help our safety team..."
              placeholderTextColor={colors.muted}
              value={partnerNotes}
              onChangeText={setPartnerNotes}
              multiline
            />

            <TouchableOpacity
              style={styles.readerDoneBtn}
              onPress={handleSubmitPartnerReport}
              activeOpacity={0.8}
            >
              <Text style={styles.readerDoneBtnText}>
                Submit Partner Report
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Invoice Copy Modal */}
      <Modal
        visible={invoiceModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setInvoiceModalVisible(false)}
      >
        <View style={styles.readerModalOverlay}>
          <View style={styles.readerModalCard}>
            <View style={styles.readerHeader}>
              <View>
                <Text style={styles.modalCategoryLabel}>
                  TAX INVOICE / CASH RECEIPT
                </Text>
                <Text style={styles.readerTitleText}>Order #YD-20481</Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setInvoiceModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color={colors.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.invoiceScroll}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.invoicePaperBox}>
                <View style={styles.invoiceShopRow}>
                  <Text style={styles.invoiceShopName}>Nizam Dum House</Text>
                  <Text style={styles.invoiceGst}>FSSAI: 11223344556677</Text>
                </View>

                <Text style={styles.invoiceDateText}>
                  Delivered: Today, 1:45 PM
                </Text>
                <Text style={styles.invoiceCustomerText}>
                  Billed to: {profile?.name || "Arjun Menon"}
                </Text>

                <View style={styles.invoiceDivider} />

                {ORDER_ITEMS_CHECKLIST.map((item) => (
                  <View key={item.id} style={styles.invoiceItemRow}>
                    <Text style={styles.invoiceItemName}>1 × {item.name}</Text>
                    <Text style={styles.invoiceItemPrice}>₹{item.price}</Text>
                  </View>
                ))}

                <View style={styles.invoiceDivider} />

                <View style={styles.invoiceSubRow}>
                  <Text style={styles.invoiceSubLabel}>Subtotal</Text>
                  <Text style={styles.invoiceSubValue}>₹329</Text>
                </View>
                <View style={styles.invoiceSubRow}>
                  <Text style={styles.invoiceSubLabel}>Delivery Fee</Text>
                  <Text
                    style={[styles.invoiceSubValue, { color: colors.teal }]}
                  >
                    FREE (Gold)
                  </Text>
                </View>
                <View style={styles.invoiceSubRow}>
                  <Text style={styles.invoiceSubLabel}>Taxes & GST (5%)</Text>
                  <Text style={styles.invoiceSubValue}>Included</Text>
                </View>

                <View style={styles.invoiceDivider} />

                <View style={styles.invoiceTotalRow}>
                  <Text style={styles.invoiceTotalLabel}>Total Paid</Text>
                  <Text style={styles.invoiceTotalValue}>₹329</Text>
                </View>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.readerDoneBtn}
              onPress={() => {
                setInvoiceModalVisible(false);
                showToast(
                  "Invoice_YD20481_NizamDumHouse.pdf downloaded to device storage.",
                );
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name="download-outline"
                size={17}
                color={colors.white}
              />
              <Text style={styles.readerDoneBtnText}>Download PDF Invoice</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Topic Guide Modal */}
      <Modal
        visible={!!topicModalDoc}
        animationType="slide"
        transparent
        onRequestClose={() => setTopicModalDoc(null)}
      >
        <View style={styles.readerModalOverlay}>
          <View style={styles.readerModalCard}>
            <View style={styles.readerHeader}>
              <View style={styles.topicHeaderLeft}>
                <Text style={styles.modalCategoryLabel}>HELP TOPIC</Text>
                <Text style={styles.readerTitleText}>
                  {topicModalDoc?.title}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseCircle}
                onPress={() => setTopicModalDoc(null)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color={colors.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.topicScroll}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.topicSubtitleHead}>
                {topicModalDoc?.subtitle}
              </Text>
              <Text style={styles.topicBodyText}>{topicModalDoc?.content}</Text>

              <View style={styles.topicHelpBox}>
                <Ionicons
                  name="shield-checkmark"
                  size={18}
                  color={colors.teal}
                />
                <Text style={styles.topicHelpText}>
                  YuDu guarantees transparent issue redressal and 100%
                  resolution for every order.
                </Text>
              </View>
            </ScrollView>

            {topicModalDoc?.actionRoute ? (
              <TouchableOpacity
                style={styles.readerDoneBtn}
                onPress={() => {
                  const targetRoute = topicModalDoc.actionRoute;
                  setTopicModalDoc(null);
                  navigation.navigate(targetRoute);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.readerDoneBtnText}>
                  {topicModalDoc.actionLabel}
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.readerDoneBtn}
                onPress={() => setTopicModalDoc(null)}
                activeOpacity={0.8}
              >
                <Text style={styles.readerDoneBtnText}>Got it</Text>
              </TouchableOpacity>
            )}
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
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  heroTextWrap: {
    flex: 1,
    marginRight: 10,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.white,
    lineHeight: 24,
  },
  heroSubtitle: {
    fontSize: 12,
    color: colors.cream,
    marginTop: 4,
  },
  heroLightningCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.orangeDeep,
    alignItems: "center",
    justifyContent: "center",
  },
  heroSearchBar: {
    backgroundColor: colors.white,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    height: 46,
  },
  heroSearchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13,
    color: colors.ink,
  },
  searchClearBtn: {
    padding: 4,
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

  // Action Cards (2 Columns)
  actionCardsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  actionCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  actionCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  actionIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBadge: {
    backgroundColor: colors.cream,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.teal,
  },
  cardBadgeText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: colors.teal,
  },
  actionCardTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.ink,
  },
  actionCardSubtitle: {
    fontSize: 10.5,
    color: colors.muted,
    marginTop: 2,
    marginBottom: 8,
  },
  actionLinkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionLinkText: {
    fontSize: 11.5,
    fontWeight: "800",
    color: colors.orange,
  },

  // Section Headers
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  sectionHeaderTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 0.6,
  },
  sectionHeaderAction: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.orange,
  },
  sectionHeaderSingle: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 14,
    paddingHorizontal: 2,
  },

  // Last Order Card (Reduced Size)
  lastOrderCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  orderTopRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  orderStoreIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  orderTitleCol: {
    flex: 1,
    marginLeft: 10,
  },
  orderStoreName: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.ink,
  },
  orderMetaText: {
    fontSize: 10.5,
    color: colors.muted,
    marginTop: 1,
  },
  deliveredPill: {
    backgroundColor: colors.cream,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.teal,
  },
  deliveredPillText: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.teal,
  },
  chipsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  issueChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.soft,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 6,
    paddingHorizontal: 8,
    flexBasis: "48%",
    flexGrow: 1,
  },
  issueChipText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.ink,
    flex: 1,
  },

  // Topic Cards (Reduced Size)
  cardContainer: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topicRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  topicIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  topicTextCol: {
    flex: 1,
    marginHorizontal: 12,
  },
  topicTitleText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.ink,
  },
  topicSubtitleText: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 1,
  },

  // FAQs (Reduced Size)
  faqCol: {
    gap: 8,
  },
  faqCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  faqHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  faqQuestionText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.ink,
    flex: 1,
    marginRight: 8,
    lineHeight: 16,
  },
  faqBody: {
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  faqAnswerText: {
    fontSize: 11,
    color: colors.muted,
    lineHeight: 16,
  },
  emptyFaqBox: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyFaqTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.ink,
    marginTop: 8,
  },
  emptyFaqSub: {
    fontSize: 12,
    color: colors.muted,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 14,
  },
  emptyContactBtn: {
    backgroundColor: colors.orange,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  emptyContactBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.white,
  },

  bottomSpacer: {
    height: 24,
  },

  // Live Chat Modal Styles
  chatModalOverlay: {
    flex: 1,
    backgroundColor: colors.ink,
    opacity: 0.98,
    justifyContent: "flex-end",
  },
  chatModalCard: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: "80%",
    paddingBottom: 16,
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  chatHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chatAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  chatHeaderName: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.ink,
  },
  chatOnlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 1,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.teal,
  },
  onlineText: {
    fontSize: 10.5,
    color: colors.teal,
    fontWeight: "700",
  },
  modalCloseBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  chatMessagesScroll: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  chatBubbleWrap: {
    marginBottom: 8,
    maxWidth: "82%",
  },
  chatBubbleLeft: {
    alignSelf: "flex-start",
  },
  chatBubbleRight: {
    alignSelf: "flex-end",
  },
  chatBubble: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  userBubble: {
    backgroundColor: colors.orange,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: colors.soft,
    borderBottomLeftRadius: 4,
  },
  typingBubble: {
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  typingDotsText: {
    fontSize: 14,
    color: colors.muted,
    letterSpacing: 2,
  },
  chatBubbleText: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  userBubbleText: {
    color: colors.white,
  },
  botBubbleText: {
    color: colors.ink,
  },
  chatTimestamp: {
    fontSize: 9.5,
    color: colors.muted,
    marginTop: 3,
    marginHorizontal: 3,
  },

  // Compact Order Ref Card
  chatOrderRefCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.soft,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginVertical: 6,
    alignSelf: "flex-start",
  },
  chatOrderRefIconBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  chatOrderRefTextCol: {
    marginRight: 10,
  },
  chatOrderRefName: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.ink,
  },
  chatOrderRefMeta: {
    fontSize: 9.5,
    color: colors.muted,
  },
  chatOrderRefBadge: {
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.teal,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  chatOrderRefBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: colors.teal,
  },

  // Quick Options Cards (Reduced Size)
  quickOptionsContainer: {
    paddingVertical: 2,
  },
  quickOptionsScroll: {
    paddingHorizontal: 12,
    gap: 6,
    paddingVertical: 4,
  },
  quickOptionChip: {
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  quickOptionChipText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.orange,
  },
  chatInputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 4,
    gap: 6,
  },
  chatTextInput: {
    flex: 1,
    height: 38,
    backgroundColor: colors.soft,
    borderRadius: 19,
    paddingHorizontal: 12,
    fontSize: 12,
    color: colors.ink,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chatSendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },

  // Call Support Modal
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
  callIconBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.vanilla,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  callModalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.ink,
    marginBottom: 6,
  },
  callModalSubtitle: {
    fontSize: 12,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 17,
    marginBottom: 16,
  },
  tollFreeBadge: {
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    width: "100%",
    alignItems: "center",
    marginBottom: 20,
  },
  tollFreeNumber: {
    fontSize: 18,
    fontWeight: "900",
    color: colors.orange,
    letterSpacing: 0.5,
  },
  tollFreeSub: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 4,
  },
  centerModalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  modalCancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.ink,
  },
  modalCallBtn: {
    flex: 1.2,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.orange,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  modalCallBtnText: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.white,
  },

  // Reader / Issue Modals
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
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalCategoryLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.orange,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  readerTitleText: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.ink,
  },
  topicHeaderLeft: {
    flex: 1,
  },
  modalCloseCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSectionLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.muted,
    letterSpacing: 0.5,
    marginTop: 14,
    marginBottom: 8,
  },
  modalExplainerText: {
    fontSize: 12,
    color: colors.muted,
    lineHeight: 17,
    marginVertical: 10,
  },
  optionsCol: {
    gap: 8,
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.soft,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  radioRowActive: {
    backgroundColor: colors.cream,
    borderColor: colors.orange,
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  radioCircleActive: {
    borderColor: colors.orange,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.orange,
  },
  radioLabelText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.ink,
    flex: 1,
  },

  // Checklist
  checklistCol: {
    gap: 8,
    marginVertical: 10,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.soft,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checklistItemActive: {
    backgroundColor: colors.cream,
    borderColor: colors.teal,
  },
  checkboxSquare: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  checkboxSquareActive: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
  },
  checklistItemName: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.ink,
    flex: 1,
  },
  checklistItemPrice: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.orange,
  },
  refundSummaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.cream,
    borderRadius: 12,
    padding: 12,
    marginVertical: 12,
  },
  refundSummaryLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.tealDeep,
  },
  refundSummaryValue: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.tealDeep,
  },
  commentsInput: {
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 12,
    color: colors.ink,
    minHeight: 60,
    textAlignVertical: "top",
    marginBottom: 16,
  },

  // Invoice Paper View
  invoiceScroll: {
    marginVertical: 14,
  },
  invoicePaperBox: {
    backgroundColor: colors.soft,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  invoiceShopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  invoiceShopName: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.ink,
  },
  invoiceGst: {
    fontSize: 10,
    color: colors.muted,
  },
  invoiceDateText: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 4,
  },
  invoiceCustomerText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.ink,
    marginTop: 2,
  },
  invoiceDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 10,
  },
  invoiceItemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  invoiceItemName: {
    fontSize: 12,
    color: colors.ink,
  },
  invoiceItemPrice: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.ink,
  },
  invoiceSubRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  invoiceSubLabel: {
    fontSize: 11,
    color: colors.muted,
  },
  invoiceSubValue: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.ink,
  },
  invoiceTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 4,
  },
  invoiceTotalLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.ink,
  },
  invoiceTotalValue: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.orange,
  },

  // Topic View
  topicScroll: {
    paddingVertical: 14,
  },
  topicSubtitleHead: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.muted,
    marginBottom: 10,
  },
  topicBodyText: {
    fontSize: 13,
    color: colors.ink,
    lineHeight: 19,
  },
  topicHelpBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.cream,
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  topicHelpText: {
    fontSize: 11,
    color: colors.tealDeep,
    flex: 1,
    lineHeight: 16,
  },
  readerDoneBtn: {
    backgroundColor: colors.orange,
    height: 48,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  disabledBtn: {
    opacity: 0.5,
  },
  readerDoneBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.white,
  },
});
