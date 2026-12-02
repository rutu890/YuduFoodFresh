import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  Animated,
  Easing,
  AppState,
  AccessibilityInfo,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gradients } from '../constants/colors';
import useUiSounds from '../hooks/useUiSounds';

/* -------------------------------------------------------------------------- */
/*  Constants                                                                  */
/* -------------------------------------------------------------------------- */

const { width: SCREEN_W } = Dimensions.get('window');
const EASE = Easing.inOut(Easing.sin);
const EASE_OUT = Easing.out(Easing.quad);
const H_PAD = 24;

const CUISINES = [
  '🍔 Burgers',
  '🍕 Pizza',
  '🥗 Salads',
  '🍜 Noodles',
  '🌮 Tacos',
  '🍣 Sushi',
  '🍰 Desserts',
  '🥤 Shakes',
];

const FOOD_FACTS = [
  "Bananas are berries, but strawberries aren't. Botany has a sense of humour! 🍌",

  "Pizza is basically a socially acceptable excuse to eat cheese for every meal. 🍕",

  "Chocolate was once used as currency. Finally, a world that made sense! 🍫",

  "Carrots weren't always orange. They were originally purple! 🥕",

  "Popcorn can jump several times its own height. Even snacks have energy! 🍿",

  "Honey can stay edible for thousands of years. Talk about a long shelf life! 🍯",

  "Pineapples can take around two years to grow. Good things take time! 🍍",

  "The crunchier the food, the louder your happiness announcement! 😋"
];

const SPARKS = [
  { left: '8%', top: 250, size: 8, color: colors.mango, dur: 4200, delay: 0 },
  { left: '88%', top: 300, size: 6, color: colors.coral, dur: 5000, delay: 900 },
  { left: '20%', top: 520, size: 10, color: colors.aqua, dur: 4800, delay: 1800 },
  { left: '75%', top: 480, size: 7, color: colors.orangeLight, dur: 3800, delay: 400 },
  { left: '50%', top: 200, size: 6, color: colors.watermelon, dur: 5200, delay: 2400 },
  { left: '92%', top: 600, size: 9, color: colors.mango, dur: 4600, delay: 1300 },
];


/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const haptic = () => {
  if (Platform.OS === 'web') return;
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch { }
};

const rise = (v) => ({
  opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
  transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }],
});

/** True only while the app is foregrounded and the user has not asked for reduced motion. */
function useAnimationsActive() {
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setForeground(s === 'active'));
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => { });
    const rm = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      sub.remove();
      rm.remove();
    };
  }, []);

  return foreground && !reduceMotion;
}

/**
 * Native-driver 0 -> 1 loop. Stops on unmount or when `active` is false.
 * pingPong: 0 -> 1 -> 0.  gap: pause after each cycle.  initialDelay: one-off start delay.
 */
function useLoop({ duration, active = true, pingPong = false, easing = Easing.linear, gap = 0, initialDelay = 0 }) {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) return undefined;
    value.setValue(0);
    const steps = [Animated.timing(value, { toValue: 1, duration, easing, useNativeDriver: true })];
    if (pingPong) {
      steps.push(Animated.timing(value, { toValue: 0, duration, easing, useNativeDriver: true }));
    }
    if (gap) steps.push(Animated.delay(gap));
    const loop = Animated.loop(Animated.sequence(steps));
    const run = initialDelay
      ? Animated.sequence([Animated.delay(initialDelay), loop])
      : loop;
    run.start();
    return () => run.stop();
  }, [active, duration, pingPong, easing, gap, initialDelay, value]);

  return value;
}

/* -------------------------------------------------------------------------- */
/*  Small reusable pieces                                                      */
/* -------------------------------------------------------------------------- */

/** Press = springy scale. Hover (web / iPad pointer) = slight lift. */
const PressableScale = memo(function PressableScale({ onPress, style, children, to = 0.96, ...rest }) {
  const scale = useRef(new Animated.Value(1)).current;
  const spring = useCallback(
    (v) => Animated.spring(scale, { toValue: v, friction: 6, tension: 220, useNativeDriver: true }).start(),
    [scale]
  );
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => spring(to)}
      onPressOut={() => spring(1)}
      onHoverIn={() => spring(1.03)}
      onHoverOut={() => spring(1)}
      {...rest}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
});

const PulseRing = memo(function PulseRing({
  size,
  radius,
  color,
  active,
  filled = false,
  duration = 2400,
  initialDelay = 0,
  borderWidth = 2,
}) {
  const v = useLoop({ duration, active, easing: EASE_OUT, initialDelay });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: radius,
        borderWidth: filled ? 0 : borderWidth,
        borderColor: color,
        backgroundColor: filled ? color : 'transparent',
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }],
      }}
    />
  );
});

const CountUp = memo(function CountUp({ to, decimals = 0, suffix = '', run, delay = 0, style }) {
  const fmt = useCallback((n) => `${n.toFixed(decimals)}${suffix}`, [decimals, suffix]);
  const [text, setText] = useState(fmt(0));

  useEffect(() => {
    if (!run) return undefined;
    const v = new Animated.Value(0);
    const id = v.addListener(({ value }) => setText(fmt(value))); // identical strings bail out of re-render
    const anim = Animated.timing(v, {
      toValue: to,
      duration: 1400,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    anim.start();
    return () => {
      anim.stop();
      v.removeListener(id);
    };
  }, [run, to, delay, fmt]);

  return <Text style={style}>{text}</Text>;
});

/* -------------------------------------------------------------------------- */
/*  Background: drifting blobs + rising sparks                                 */
/* -------------------------------------------------------------------------- */

const Blob = memo(function Blob({ color, size, style, dx, dy, duration, active }) {
  const v = useLoop({ duration, active, pingPong: true, easing: EASE });
  return (
    <Animated.View
      style={[
        { position: 'absolute', width: size, height: size, borderRadius: size / 2, overflow: 'hidden' },
        style,
        {
          transform: [
            { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, dy] }) },
            { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) },
          ],
        },
      ]}
    >
      <LinearGradient colors={[`${color}66`, `${color}00`]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
});

const Spark = memo(function Spark({ left, top, size, color, dur, delay, active }) {
  const v = useLoop({ duration: dur, active, initialDelay: delay });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left,
        top,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity: v.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 0.8, 0.8, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -110] }) },
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.2] }) },
        ],
      }}
    />
  );
});

const Background = memo(function Background({ active }) {
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Blob
        color={colors.orangeLight}
        size={300}
        style={{ top: -100, right: -100 }}
        dx={-30}
        dy={40}
        duration={6000}
        active={active}
      />

      <Blob
        color={colors.mango}
        size={260}
        style={{ top: 320, left: -130 }}
        dx={40}
        dy={-30}
        duration={7000}
        active={active}
      />

      <Blob
        color={colors.aqua}
        size={220}
        style={{ bottom: 60, right: -100 }}
        dx={-30}
        dy={-40}
        duration={6500}
        active={active}
      />
    </View>
  );
});

/* -------------------------------------------------------------------------- */
/*  Hero: floating emojis, live chart card                                     */
/* -------------------------------------------------------------------------- */

const DeliveryIllustration = memo(function DeliveryIllustration({ active }) {
  const ride = useLoop({ duration: 2600, active, pingPong: true, easing: EASE });
  const bob = useLoop({ duration: 950, active, pingPong: true, easing: EASE });

  return (
    <View style={styles.deliveryScene}>
      <View style={styles.routeLine}>
        {[0, 1, 2, 3, 4, 5, 6].map((dot) => <View key={dot} style={styles.routeDot} />)}
      </View>
      <View style={styles.destinationPin}>
        <Ionicons name="restaurant" size={19} color={colors.tealDeep} />
      </View>
      <Animated.View
        style={[
          styles.deliveryRider,
          {
            transform: [
              { translateX: ride.interpolate({ inputRange: [0, 1], outputRange: [-66, 66] }) },
              { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) },
            ],
          },
        ]}
      >
        <Text style={styles.deliveryEmoji}>🛵</Text>
        <View style={styles.foodBag}>
          <Ionicons name="fast-food" size={17} color={colors.white} />
        </View>
      </Animated.View>
      <View style={styles.deliveryCopy}>
        <Text style={styles.deliveryTitle}>Good food is on its way!</Text>
      </View>
      <Animated.View
        style={[
          styles.deliverySparkle,
          {
            opacity: bob.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }),
            transform: [{ scale: bob.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.15] }) }],
          },
        ]}
      >
        {/* <Ionicons
          name="home"
          size={20}
          color={colors.tealDeep}
        /> */}

      </Animated.View>
      <Ionicons
        name="home"
        size={20}
        color={colors.tealDeep} />
    </View>
  );
});

const LiveCard = memo(function LiveCard({ active, run }) {
  return (
    <View >
      {/* <View style={styles.cardHeader}>
        <View style={styles.liveRow}>
          <View style={styles.liveDotWrap}>
            <PulseRing size={8} radius={4} color={colors.teal} filled active={active} duration={1600} />
            <View style={styles.liveDot} />
          </View>
          <Text style={styles.cardTitle}>Happiness in motion</Text>
        </View>
        <View style={styles.trendChip}>
          <Ionicons name="heart" size={12} color={colors.tealDeep} />
        </View>
      </View> */}
      <DeliveryIllustration active={active} />

    </View>
  );
});

/* -------------------------------------------------------------------------- */
/*  Cuisine marquee (endless, seamless)                                        */
/* -------------------------------------------------------------------------- */

const ChipSet = memo(function ChipSet({ onLayout }) {
  return (
    <View style={styles.chipSet} onLayout={onLayout}>
      {CUISINES.map((c) => (
        <View key={c} style={styles.chip}>
          <Text style={styles.chipText}>{c}</Text>
        </View>
      ))}
    </View>
  );
});

const Marquee = memo(function Marquee({ active }) {
  const [setW, setSetW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active || !setW) return undefined;
    x.setValue(0);
    const loop = Animated.loop(
      Animated.timing(x, {
        toValue: -setW,
        duration: setW * 70,
        easing: Easing.linear,
        useNativeDriver: true
      })
    );
    loop.start();
    return () => loop.stop();
  }, [active, setW, x]);

  const onLayout = useCallback((e) => setSetW((w) => w || e.nativeEvent.layout.width), []);

  return (
    <View style={styles.marquee}>
      <ScrollView horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false}>
        <Animated.View style={{ flexDirection: 'row', transform: [{ translateX: x }] }}>
          <ChipSet onLayout={onLayout} />
          <ChipSet />
        </Animated.View>
      </ScrollView>
      {/* <LinearGradient pointerEvents="none" colors={[colors.cream, `${colors.cream}00`]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.edgeFade, { left: 0 }]} /> */}
      {/* <LinearGradient pointerEvents="none" colors={[`${colors.cream}00`, colors.cream]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.edgeFade, { right: 0 }]} /> */}
    </View>
  );
});

/* -------------------------------------------------------------------------- */
/*  Toast (success pop-up)                                                     */
/* -------------------------------------------------------------------------- */

const Toast = memo(function Toast({ event, top }) {
  const slide = useRef(new Animated.Value(0)).current;
  const tick = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!event) return undefined;
    slide.setValue(0);
    tick.setValue(0);
    ring.setValue(0);
    const anim = Animated.sequence([
      Animated.spring(slide, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }),
      Animated.parallel([
        Animated.spring(tick, { toValue: 1, friction: 4, tension: 140, useNativeDriver: true }),
        Animated.timing(ring, { toValue: 1, duration: 900, easing: EASE_OUT, useNativeDriver: true }),
      ]),
      Animated.delay(2300),
      Animated.timing(slide, { toValue: 0, duration: 920, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [event, slide, tick, ring]);

  if (!event) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.toast,
        {
          top,
          opacity: slide,
          transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [-110, 0] }) }],
        },
      ]}
    >
      <View style={styles.toastIconWrap}>
        <Animated.View
          style={[
            styles.toastRing,
            {
              borderColor: event.color,
              opacity: ring.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
              transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }],
            },
          ]}
        />
        <Animated.View style={[styles.toastIcon, { backgroundColor: event.color, transform: [{ scale: tick }] }]}>
          <Ionicons name={event.icon} size={18} color={colors.white} />
        </Animated.View>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.toastTitle} numberOfLines={1}>{event.title}</Text>
        <Text style={styles.toastSub} numberOfLines={2}>{event.sub}</Text>
      </View>
    </Animated.View>
  );
});

/* -------------------------------------------------------------------------- */
/*  Skeleton                                                                   */
/* -------------------------------------------------------------------------- */

const Bone = memo(function Bone({ w, h, r = 12, shimmer, style }) {
  const tx = shimmer.interpolate({ inputRange: [0, 1], outputRange: [-160, SCREEN_W] });
  return (
    <View style={[{ width: w, height: h, borderRadius: r, backgroundColor: colors.vanilla, overflow: 'hidden' }, style]}>
      <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 160, transform: [{ translateX: tx }] }}>
        <LinearGradient colors={['#FFFFFF00', '#FFFFFFB3', '#FFFFFF00']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
});

const Skeleton = memo(function Skeleton({ opacity, shimmer, insets }) {
  return (
    <Animated.View style={[styles.skeleton, { opacity, paddingTop: insets.top + 24, paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View style={{ alignItems: 'center' }}>
        <Bone w={78} h={78} r={25} shimmer={shimmer} />
        <Bone w={150} h={20} shimmer={shimmer} style={{ marginTop: 14 }} />
        <Bone w={110} h={12} shimmer={shimmer} style={{ marginTop: 8 }} />
      </View>
      <Bone w="100%" h={210} r={24} shimmer={shimmer} style={{ marginTop: 28 }} />
      <View style={{ alignItems: 'center', marginTop: 28 }}>
        <Bone w={170} h={30} shimmer={shimmer} />
        <Bone w={210} h={30} shimmer={shimmer} style={{ marginTop: 8 }} />
        <Bone w="90%" h={12} shimmer={shimmer} style={{ marginTop: 18 }} />
        <Bone w="70%" h={12} shimmer={shimmer} style={{ marginTop: 8 }} />
      </View>
      <View style={{ flex: 1 }} />
      <Bone w="100%" h={56} r={18} shimmer={shimmer} />
      <Bone w="100%" h={54} r={18} shimmer={shimmer} style={{ marginTop: 12 }} />
    </Animated.View>
  );
});

/* -------------------------------------------------------------------------- */
/*  Screen                                                                     */
/* -------------------------------------------------------------------------- */

export default function WelcomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const active = useAnimationsActive();
  const { play, enabled, toggle } = useUiSounds(true);

  const [ready, setReady] = useState(false);
  const [skeletonGone, setSkeletonGone] = useState(false);
  const [toast, setToast] = useState(null);

  const enter = useRef(Array.from({ length: 5 }, () => new Animated.Value(0))).current;
  const skeletonOpacity = useRef(new Animated.Value(1)).current;
  const underline = useRef(new Animated.Value(0)).current;

  const shimmer = useLoop({ duration: 1200, active: !skeletonGone, easing: EASE });
  const arrow = useLoop({ duration: 650, active, pingPong: true, easing: EASE });
  const shine = useLoop({ duration: 1200, active, gap: 2200, easing: Easing.inOut(Easing.quad) });

  // 1) Simulated bootstrap. Replace with your real check (token restore, fonts, config...).
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 900);
    return () => clearTimeout(t);
  }, []);

  // 2) Skeleton -> content, then staggered entrance (one orchestrated moment).
  useEffect(() => {
    if (!ready) return;
    Animated.timing(skeletonOpacity, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => setSkeletonGone(true));
    Animated.stagger(
      110,
      enter.map((v) => Animated.spring(v, { toValue: 1, friction: 8, tension: 45, useNativeDriver: true }))
    ).start();
    Animated.timing(underline, { toValue: 1, duration: 700, delay: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [ready, enter, skeletonOpacity, underline]);

  // Rotate playful food facts in the top toast while the welcome screen is visible.
  // useEffect(() => {
  //   if (!ready || !active) return undefined;
  //   let i = 0;
  //   const showFact = () => {
  //     const fact = FOOD_FACTS[i % FOOD_FACTS.length];
  //     i += 1;
  //     setToast({
  //       id: Date.now(),
  //       icon: 'bulb-outline',
  //       color: colors.orange,
  //       title: 'A little food for thought',
  //       sub: fact,
  //     });
  //   };
  //   const first = setTimeout(showFact, 2200);
  //   const every = setInterval(showFact, 8500);
  //   return () => {
  //     clearTimeout(first);
  //     clearInterval(every);
  //   };
  // }, [ready, active]);

  const go = useCallback(
    (route) => {
      play('tap');
      haptic();
      navigation.navigate(route);
    },
    [navigation, play]
  );
  const goSignup = useCallback(() => go('Signup'), [go]);
  const goLogin = useCallback(() => go('Login'), [go]);
  const onToggleSound = useCallback(() => {
    haptic();
    toggle();
  }, [toggle]);


  const arrowStyle = { transform: [{ translateX: arrow.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }) }] };
  const shineStyle = {
    transform: [
      { translateX: shine.interpolate({ inputRange: [0, 1], outputRange: [-120, SCREEN_W] }) },
      { rotate: '18deg' },
    ],
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.cream} />


      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + 48,
          paddingHorizontal: H_PAD,
          paddingBottom: 12
        }}
      >
        {/* Hero */}
        <Animated.View style={[styles.hero, rise(enter[1])]}>
          <LiveCard active={active} run={ready} />
        </Animated.View>

        {/* Brand - Static Logo */}
        <View style={styles.top}>
          <View style={styles.logoWrap}>
            <View style={styles.logoShadow}>
              <LinearGradient
                colors={gradients.hero}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.logo}
              >
                <LinearGradient
                  colors={['#FFFFFF55', '#FFFFFF00']}
                  style={styles.logoGloss}
                />

                <Ionicons
                  name="fast-food"
                  size={43}
                  color={colors.white}
                />
              </LinearGradient>
            </View>
          </View>

          <Text style={styles.brand}>YUDU FOOD</Text>
          <Text style={styles.tagline}>Good food. Great mood.</Text>
        </View>



        {/* Heading */}
        <Animated.View style={[styles.heading, rise(enter[2])]}>

          <View style={styles.underlineClip}>
            <Animated.View
              style={{ transform: [{ translateX: underline.interpolate({ inputRange: [0, 1], outputRange: [-130, 0] }) }] }}
            >
              <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
            </Animated.View>
          </View>
          {/* <Text style={styles.description}>
            Discover delicious food from restaurants around you and get it delivered to your doorstep.
          </Text> */}
        </Animated.View>

        {/* Cuisines */}
        <Animated.View style={[{ marginTop: 22 }, rise(enter[3])]}>
          <Marquee active={active} />
        </Animated.View>
      </ScrollView>

      {/* Actions (pinned, safe-area aware so the terms text is never cut off) */}
      <Animated.View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }, rise(enter[4])]}>
        <LinearGradient pointerEvents="none" colors={[`${colors.cream}00`, colors.cream]} style={styles.footerFade} />

        <PressableScale onPress={goSignup} style={styles.primaryWrap} accessibilityRole="button" accessibilityLabel="Create account">
          <View style={styles.primaryClip}>
            <LinearGradient colors={gradients.warm} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.primaryInner}>
              <Text style={styles.primaryText}>CREATE ACCOUNT</Text>
              <Animated.View style={arrowStyle}>
                <Ionicons name="arrow-forward" size={19} color={colors.white} />
              </Animated.View>
              <Animated.View pointerEvents="none" style={[styles.shine, shineStyle]} />
            </LinearGradient>
          </View>
        </PressableScale>

        <PressableScale onPress={goLogin} to={0.97} style={styles.secondaryButton} accessibilityRole="button" accessibilityLabel="I already have an account">
          <Ionicons name="log-in-outline" size={18} color={colors.orangeDeep} />
          <Text style={styles.secondaryText}>I ALREADY HAVE AN ACCOUNT</Text>
        </PressableScale>

        <Text style={styles.terms}>
          By continuing, you agree to our <Text style={styles.termsLink}>Terms</Text> & <Text style={styles.termsLink}>Privacy Policy</Text>.
        </Text>
      </Animated.View>

      {!skeletonGone && <Skeleton opacity={skeletonOpacity} shimmer={shimmer} insets={insets} />}

      <Toast event={toast} top={insets.top + 8} />

      <PressableScale
        onPress={onToggleSound}
        style={[styles.soundBtn, { top: insets.top + 10 }]}
        accessibilityRole="button"
        accessibilityLabel={enabled ? 'Mute sounds' : 'Unmute sounds'}
        hitSlop={8}
      >
        <Ionicons name={enabled ? 'volume-high' : 'volume-mute'} size={16} color={colors.orangeDeep} />
      </PressableScale>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*  Styles                                                                     */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },

  /* brand */
  top: { alignItems: 'center' },
  logoWrap: { width: 78, height: 78, alignItems: 'center', justifyContent: 'center' },
  logoShadow: {
    borderRadius: 25,
    shadowColor: colors.orange,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
    backgroundColor: colors.orange,
  },
  logo: { width: 88, height: 88, borderRadius: 25, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logoGloss: { position: 'absolute', top: 0, left: 0, right: 0, height: 86 },
  brand: { color: colors.ink, fontSize: 20, fontWeight: '900', letterSpacing: 3, marginTop: 14 },
  tagline: { color: colors.muted, fontSize: 12, marginTop: 4 },

  /* hero */
  hero: { marginTop: 30 },

  card: {
    backgroundColor: `${colors.white}E6`,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    shadowColor: colors.orange,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 5,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDotWrap: { width: 8, height: 8, alignItems: 'center', justifyContent: 'center' },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.teal },
  liveText: { color: colors.tealDeep, fontSize: 12, fontWeight: '800' },
  cardTitle: { color: colors.muted, fontSize: 12, fontWeight: '600', marginLeft: 4 },
  trendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: `${colors.teal}1A`,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  trendText: { color: colors.tealDeep, fontSize: 11, fontWeight: '800' },

  deliveryScene: {
    height: 120,
    marginTop: 14,
    marginBottom: 2,
    borderRadius: 18,
    backgroundColor: colors.cream,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  routeLine: {
    position: 'absolute',
    left: 24,
    right: 34,
    top: 58,
    height: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderStyle: 'dashed',
    borderTopWidth: 2,
    borderColor: `${colors.orange}80`,
  },
  routeDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.orangeLight },
  destinationPin: {
    position: 'absolute',
    right: 19,
    top: 37,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${colors.teal}22`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryRider: {
    position: 'absolute',
    left: '50%',
    top: 25,
    width: 76,
    height: 54,
    marginLeft: -38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryEmoji: { fontSize: 39 },
  foodBag: {
    position: 'absolute',
    right: 1,
    top: 0,
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: colors.orange,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryCopy: { position: 'absolute', bottom: 10, left: 10, right: 10, alignItems: 'center' },
  deliveryTitle: { color: colors.teal, fontSize: 13, fontWeight: '900' },
  deliverySubtitle: { color: colors.muted, fontSize: 11, marginTop: 2 },
  deliverySparkle: { position: 'absolute', left: 25, top: 25 },

  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: colors.ink, fontSize: 17, fontWeight: '900' },
  statLabel: { color: colors.muted, fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, height: 26, backgroundColor: colors.border },

  /* heading */
  heading: { alignItems: 'center', marginTop: 26, paddingHorizontal: 5 },
  headingText: { color: colors.orange, fontSize: 24, fontWeight: '900', textAlign: 'center' },
  headingAccent: { color: colors.orange, fontSize: 20, fontWeight: '900', textAlign: 'center' },
  underlineClip: { width: 130, height: 5, borderRadius: 3, overflow: 'hidden', marginTop: 6 },
  underline: { width: 130, height: 5, borderRadius: 3 },
  description: { color: colors.muted, fontSize: 14, lineHeight: 23, textAlign: 'center', marginTop: 14 },

  /* marquee */
  marquee: { marginHorizontal: -H_PAD, overflow: 'hidden' },
  chipSet: { flexDirection: 'row', paddingRight: 10 },
  chip: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 10,
  },
  chipText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  edgeFade: { position: 'absolute', top: 0, bottom: 0, width: 32 },

  /* footer */
  footer: { paddingHorizontal: H_PAD, paddingTop: 12, gap: 12 },
  footerFade: { position: 'absolute', top: -24, left: 0, right: 0, height: 24 },
  primaryWrap: {
    borderRadius: 18,
    backgroundColor: colors.orange,
    shadowColor: colors.orange,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  primaryClip: { borderRadius: 18, overflow: 'hidden' },
  primaryInner: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  primaryText: { color: colors.white, fontWeight: '900', fontSize: 14, letterSpacing: 0.5 },
  shine: { position: 'absolute', top: -20, bottom: -20, left: 0, width: 36, backgroundColor: '#FFFFFF40' },
  secondaryButton: {
    height: 54,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.orange,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryText: { color: colors.orangeDeep, fontWeight: '900', fontSize: 12.5, letterSpacing: 0.3 },
  terms: { color: colors.muted, fontSize: 11, textAlign: 'center', marginTop: 2 },
  termsLink: { color: colors.orangeDeep, fontWeight: '700' },

  /* overlays */
  skeleton: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.cream, paddingHorizontal: H_PAD, zIndex: 30 },
  soundBtn: {
    position: 'absolute',
    right: 16,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: `${colors.white}F2`,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
  },
  toastIconWrap: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  toastRing: { position: 'absolute', width: 36, height: 36, borderRadius: 18, borderWidth: 2 },
  toastIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  toastTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  toastSub: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 2, flexShrink: 1 },
});