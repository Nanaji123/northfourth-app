import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  StatusBar,
  Dimensions,
  Image,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppDispatch} from '../store';
import {hydrateAuth} from '../store/slices/authSlice';

const {width, height} = Dimensions.get('window');

// Network node positions (for the constellation background)
const NODES = [
  {x: 0.1, y: 0.08}, {x: 0.35, y: 0.05}, {x: 0.72, y: 0.12}, {x: 0.9, y: 0.06},
  {x: 0.05, y: 0.28}, {x: 0.55, y: 0.22}, {x: 0.88, y: 0.31},
  {x: 0.18, y: 0.48}, {x: 0.82, y: 0.52},
  {x: 0.08, y: 0.68}, {x: 0.42, y: 0.72}, {x: 0.76, y: 0.65},
  {x: 0.22, y: 0.88}, {x: 0.6, y: 0.85}, {x: 0.92, y: 0.78},
];

const SplashScreen: React.FC = () => {
  const dispatch = useAppDispatch();

  // Animations
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;
  const ring3 = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const nodeOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    dispatch(hydrateAuth());

    // Node dots fade in
    Animated.timing(nodeOpacity, {
      toValue: 1, duration: 800, useNativeDriver: true,
    }).start();

    // Logo entrance
    Animated.parallel([
      Animated.spring(logoScale, {toValue: 1, tension: 55, friction: 7, useNativeDriver: true}),
      Animated.timing(logoOpacity, {toValue: 1, duration: 500, useNativeDriver: true}),
    ]).start(() => {
      // Text
      Animated.timing(textOpacity, {toValue: 1, duration: 400, useNativeDriver: true}).start();
      // Progress bar
      Animated.timing(progressWidth, {
        toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: false,
      }).start();
    });

    // Pulse rings - staggered loop
    const pulse = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {toValue: 1, duration: 2000, useNativeDriver: true}),
          Animated.timing(anim, {toValue: 0, duration: 0, useNativeDriver: true}),
        ]),
      );
    pulse(ring1, 0).start();
    pulse(ring2, 650).start();
    pulse(ring3, 1300).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#0B0F1A" />

      {/* ── Background constellation ── */}
      <Animated.View style={[styles.nodesLayer, {opacity: nodeOpacity}]}>
        {NODES.map((n, i) => (
          <View
            key={i}
            style={[
              styles.node,
              {left: n.x * width, top: n.y * height},
            ]}
          />
        ))}
        {/* Lines between some nodes */}
        <View style={[styles.line, {top: '8%', left: '10%', width: '25%', transform: [{rotate: '15deg'}]}]} />
        <View style={[styles.line, {top: '22%', left: '55%', width: '33%', transform: [{rotate: '-8deg'}]}]} />
        <View style={[styles.line, {top: '68%', left: '8%', width: '34%', transform: [{rotate: '10deg'}]}]} />
        <View style={[styles.line, {top: '72%', left: '42%', width: '34%', transform: [{rotate: '-5deg'}]}]} />
      </Animated.View>

      {/* ── Center ── */}
      <SafeAreaView style={styles.center}>
        {/* Pulse rings */}
        {[ring1, ring2, ring3].map((r, i) => (
          <Animated.View
            key={i}
            style={[
              styles.pulseRing,
              {
                opacity: r.interpolate({inputRange: [0, 0.5, 1], outputRange: [0, 0.4, 0]}),
                transform: [{scale: r.interpolate({inputRange: [0, 1], outputRange: [0.5, 2.2]})}],
              },
            ]}
          />
        ))}

        {/* Logo */}
        <Animated.View style={[styles.logoOuter, {opacity: logoOpacity, transform: [{scale: logoScale}]}]}>
          <Image 
            source={require('../assests/logon4.png')} 
            style={styles.logoImage} 
            resizeMode="contain"
          />
          {/* Corner accents */}
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
        </Animated.View>

        {/* Text */}
        <Animated.View style={[styles.textBlock, {opacity: textOpacity}]}>
          <Text style={styles.appName}>nothfouth</Text>
          <View style={styles.taglineRow}>
            {['Build', '·', 'Connect', '·', 'Grow'].map((w, i) => (
              <Text key={i} style={[styles.tagWord, w === '·' && styles.tagDot]}>{w}</Text>
            ))}
          </View>
        </Animated.View>

        {/* Progress */}
        <Animated.View style={[styles.progressBar, {opacity: textOpacity}]}>
          <Animated.View
            style={[
              styles.progressFill,
              {width: progressWidth.interpolate({inputRange: [0, 1], outputRange: ['0%', '100%']})},
            ]}
          />
        </Animated.View>

        <Animated.Text style={[styles.loadingText, {opacity: textOpacity}]}>
          Loading your network...
        </Animated.Text>
      </SafeAreaView>

      {/* Bottom tag */}
      <View style={styles.bottomTag}>
        <Text style={styles.bottomText}>Developer Network</Text>
        <View style={styles.bottomDot} />
      </View>
    </View>
  );
};

const LOGO_SIZE = 100;
const RING_SIZE = LOGO_SIZE * 1.4;

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#0B0F1A'},
  nodesLayer: {position: 'absolute', width, height},
  node: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(91,77,219,0.55)',
  },
  line: {
    position: 'absolute',
    height: 1,
    backgroundColor: 'rgba(91,77,219,0.18)',
  },
  center: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  pulseRing: {
    position: 'absolute',
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 1.5,
    borderColor: '#5B4DDB',
  },
  logoOuter: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    shadowColor: '#5B4DDB',
    shadowOffset: {width: 0, height: 10},
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 28,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  corner: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderColor: 'rgba(91,77,219,0.5)',
  },
  cornerTL: {top: -6, left: -6, borderTopWidth: 1.5, borderLeftWidth: 1.5},
  cornerTR: {top: -6, right: -6, borderTopWidth: 1.5, borderRightWidth: 1.5},
  cornerBL: {bottom: -6, left: -6, borderBottomWidth: 1.5, borderLeftWidth: 1.5},
  cornerBR: {bottom: -6, right: -6, borderBottomWidth: 1.5, borderRightWidth: 1.5},
  textBlock: {alignItems: 'center', marginBottom: 40},
  appName: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
    marginBottom: 10,
  },
  taglineRow: {flexDirection: 'row', gap: 6},
  tagWord: {fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: '500', letterSpacing: 1},
  tagDot: {color: '#5B4DDB'},
  progressBar: {
    width: 180,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#5B4DDB',
    borderRadius: 2,
  },
  loadingText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 0.5,
  },
  bottomTag: {
    alignItems: 'center',
    paddingBottom: 28,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  bottomText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.2)',
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  bottomDot: {width: 4, height: 4, borderRadius: 2, backgroundColor: '#5B4DDB', opacity: 0.6},
});

export default SplashScreen;
