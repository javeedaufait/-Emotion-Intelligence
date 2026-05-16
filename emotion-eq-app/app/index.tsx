import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { router } from 'expo-router';
import { Colors, FontSizes, Spacing } from '@/constants/theme';

const RAINBOW = ['🔴', '🟠', '🟡', '🟢', '🔵', '🟣'];

export default function SplashScreen() {
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(60)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const rainbowOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const characterFloat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Character bounce animation loop
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(characterFloat, { toValue: -15, duration: 800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(characterFloat, { toValue: 0, duration: 800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );

    Animated.sequence([
      // Logo pop in
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, tension: 60, friction: 5, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
      // Title slide up
      Animated.parallel([
        Animated.spring(titleSlide, { toValue: 0, tension: 80, friction: 8, useNativeDriver: true }),
        Animated.timing(titleOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      // Rainbow + subtitle appear
      Animated.parallel([
        Animated.timing(rainbowOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(subtitleOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
    ]).start(() => {
      floatLoop.start();
    });

    const timer = setTimeout(() => {
      router.replace('/home' as any);
    }, 3000);

    return () => {
      clearTimeout(timer);
      floatLoop.stop();
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Sky gradient background */}
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />

      {/* Decorative clouds */}
      <Text style={[styles.cloud, styles.cloud1]}>☁️</Text>
      <Text style={[styles.cloud, styles.cloud2]}>☁️</Text>
      <Text style={[styles.cloud, styles.cloud3]}>☁️</Text>

      {/* Rainbow arc */}
      <Animated.View style={[styles.rainbowRow, { opacity: rainbowOpacity }]}>
        {RAINBOW.map((dot, i) => (
          <Text key={i} style={[styles.rainbowDot, { fontSize: 20 + i * 2 }]}>{dot}</Text>
        ))}
      </Animated.View>

      {/* Main logo emoji */}
      <Animated.View style={[
        styles.logoContainer,
        { transform: [{ scale: logoScale }, { translateY: characterFloat }], opacity: logoOpacity }
      ]}>
        <Text style={styles.logo}>🌈</Text>
      </Animated.View>

      {/* Title */}
      <Animated.View style={{ transform: [{ translateY: titleSlide }], opacity: titleOpacity }}>
        <Text style={styles.title}>Emotion</Text>
        <Text style={styles.titleAccent}>Adventure Land</Text>
      </Animated.View>

      {/* Characters */}
      <Animated.View style={[styles.characters, { opacity: subtitleOpacity }]}>
        <Text style={styles.charEmoji}>🐰</Text>
        <Text style={styles.charEmoji}>🐢</Text>
        <Text style={styles.charEmoji}>🦁</Text>
      </Animated.View>

      {/* Subtitle */}
      <Animated.View style={{ opacity: subtitleOpacity }}>
        <Text style={styles.subtitle}>Learn emotions through play! 🎮</Text>
      </Animated.View>

      {/* Loading dots */}
      <View style={styles.dots}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.dot, { backgroundColor: Colors.rainbow[i * 2] }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bgTop: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: '60%',
    backgroundColor: '#74C7FF',
  },
  bgBottom: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: '40%',
    backgroundColor: '#C8F7A6',
  },
  cloud: {
    position: 'absolute',
    fontSize: 50,
    opacity: 0.8,
  },
  cloud1: { top: '8%', left: '5%' },
  cloud2: { top: '15%', right: '8%' },
  cloud3: { top: '5%', right: '35%' },
  rainbowRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: Spacing.md,
  },
  rainbowDot: {
    marginHorizontal: 2,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  logo: {
    fontSize: 70,
  },
  title: {
    fontSize: FontSizes.xxxl,
    fontWeight: '900',
    color: Colors.white,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  titleAccent: {
    fontSize: FontSizes.xxl,
    fontWeight: '800',
    color: '#FFD700',
    textAlign: 'center',
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  characters: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  charEmoji: {
    fontSize: FontSizes.emojiLg,
  },
  subtitle: {
    fontSize: FontSizes.md,
    color: Colors.white,
    fontWeight: '700',
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    borderRadius: 20,
    overflow: 'hidden',
  },
  dots: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
