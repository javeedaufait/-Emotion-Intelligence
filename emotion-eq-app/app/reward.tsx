import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useGame } from '@/context/GameContext';
import StarsDisplay from '@/components/StarsDisplay';
import { Colors, FontSizes, Radius, Shadows, Spacing } from '@/constants/theme';

const STICKERS = ['🌟', '🦋', '🌈', '🎀', '🏆', '💎', '🌺', '🎊', '🦄', '🌙'];

export default function RewardScreen() {
  const { gameSession, selectedCharacter, saveProgress, currentLevel } = useGame();
  const confettiAnims = useRef([...Array(12)].map(() => ({
    x: new Animated.Value(0),
    y: new Animated.Value(0),
    opacity: new Animated.Value(1),
    scale: new Animated.Value(0),
  }))).current;
  const titleScale = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.5)).current;
  const stickerScale = useRef(new Animated.Value(0)).current;

  const totalCorrect = gameSession.game1Score.correct + gameSession.game2Score.correct + gameSession.game3Score.correct;
  const totalAnswered = gameSession.game1Score.total + gameSession.game2Score.total + gameSession.game3Score.total;
  const stars = totalCorrect >= totalAnswered * 0.8 ? 3 : totalCorrect >= totalAnswered * 0.5 ? 2 : 1;
  const sticker = STICKERS[Math.floor(Math.random() * STICKERS.length)];

  useEffect(() => {
    saveProgress(gameSession);

    // Main card animation
    Animated.sequence([
      Animated.spring(cardScale, { toValue: 1, tension: 60, friction: 5, useNativeDriver: true }),
      Animated.spring(titleScale, { toValue: 1, tension: 80, friction: 6, useNativeDriver: true }),
    ]).start(() => {
      Animated.spring(stickerScale, { toValue: 1, tension: 80, friction: 5, useNativeDriver: true }).start();
    });

    // Confetti burst
    confettiAnims.forEach((anim, i) => {
      const angle = (i / confettiAnims.length) * Math.PI * 2;
      const distance = 120 + Math.random() * 80;
      Animated.sequence([
        Animated.delay(i * 60),
        Animated.parallel([
          Animated.spring(anim.scale, { toValue: 1, tension: 100, friction: 5, useNativeDriver: true }),
          Animated.timing(anim.x, { toValue: Math.cos(angle) * distance, duration: 800, useNativeDriver: true }),
          Animated.timing(anim.y, { toValue: Math.sin(angle) * distance - 50, duration: 800, useNativeDriver: true }),
          Animated.timing(anim.opacity, { toValue: 0, duration: 1200, useNativeDriver: true }),
        ]),
      ]).start();
    });
  }, []);

  const CONFETTI_EMOJIS = ['🎉', '⭐', '🌟', '✨', '🎊', '💫', '🎈', '🎁', '🦋', '🌈', '💎', '🎀'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Confetti burst */}
        <View style={styles.confettiContainer} pointerEvents="none">
          {confettiAnims.map((anim, i) => (
            <Animated.Text
              key={i}
              style={[
                styles.confettiPiece,
                {
                  transform: [{ translateX: anim.x }, { translateY: anim.y }, { scale: anim.scale }],
                  opacity: anim.opacity,
                },
              ]}
            >
              {CONFETTI_EMOJIS[i % CONFETTI_EMOJIS.length]}
            </Animated.Text>
          ))}
        </View>

        {/* Reward card */}
        <Animated.View style={[styles.rewardCard, { transform: [{ scale: cardScale }] }]}>
          {/* Header */}
          <View style={styles.headerBg}>
            <Animated.Text style={[styles.trophy, { transform: [{ scale: titleScale }] }]}>🏆</Animated.Text>
            <Text style={styles.congrats}>Level Complete!</Text>
            <Text style={styles.levelBadge}>Level {currentLevel - 1 > 0 ? currentLevel - 1 : 1} ✓</Text>
          </View>

          {/* Character celebration */}
          {selectedCharacter && (
            <View style={[styles.charCelebration, { backgroundColor: selectedCharacter.bgColor }]}>
              <Text style={styles.charEmoji}>{selectedCharacter.emoji}</Text>
              <Text style={[styles.charName, { color: selectedCharacter.color }]}>
                {selectedCharacter.encouragement[2] ?? selectedCharacter.encouragement[0]}
              </Text>
            </View>
          )}

          {/* Stars */}
          <View style={styles.starsSection}>
            <Text style={styles.sectionLabel}>Your Stars ⭐</Text>
            <StarsDisplay count={stars} total={3} size={50} animate={true} />
          </View>

          {/* Score breakdown */}
          <View style={styles.scoresSection}>
            <Text style={styles.sectionLabel}>Your Score 📊</Text>
            {[
              { name: '😊 Emotion Faces', score: gameSession.game1Score },
              { name: '📖 Story Time', score: gameSession.game2Score },
              { name: '🎨 Mood Colors', score: gameSession.game3Score },
            ].map((item, i) => (
              <View key={i} style={styles.scoreRow}>
                <Text style={styles.scoreName}>{item.name}</Text>
                <View style={[styles.scoreBadge, {
                  backgroundColor: item.score.correct >= item.score.total * 0.8
                    ? Colors.correctLight
                    : Colors.wrongLight
                }]}>
                  <Text style={[styles.scoreValue, {
                    color: item.score.correct >= item.score.total * 0.8
                      ? Colors.correct
                      : Colors.wrong
                  }]}>
                    {item.score.correct}/{item.score.total}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Sticker unlock */}
          <View style={styles.stickerSection}>
            <Text style={styles.sectionLabel}>Sticker Unlocked! 🎨</Text>
            <Animated.Text style={[styles.sticker, { transform: [{ scale: stickerScale }] }]}>
              {sticker}
            </Animated.Text>
            <Text style={styles.stickerLabel}>New: {sticker} Sticker!</Text>
          </View>
        </Animated.View>

        {/* Emotions learned */}
        <View style={styles.emotionsCard}>
          <Text style={styles.emotionsTitle}>Emotions You Explored! 🌈</Text>
          <View style={styles.emotionsGrid}>
            {[
              { e: '😊', n: 'Happy' }, { e: '😢', n: 'Sad' },
              { e: '😡', n: 'Angry' }, { e: '😲', n: 'Surprised' },
              { e: '🤩', n: 'Excited' }, { e: '😨', n: 'Scared' },
            ].map((em, i) => (
              <View key={i} style={styles.emotionBadge}>
                <Text style={styles.emotionEmoji}>{em.e}</Text>
                <Text style={styles.emotionName}>{em.n}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.homeBtn}
            onPress={() => router.replace('/home' as any)}
            activeOpacity={0.85}
          >
            <Text style={styles.homeBtnText}>🏠 Go Home</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.progressBtn}
            onPress={() => router.push('/progress' as any)}
            activeOpacity={0.85}
          >
            <Text style={styles.progressBtnText}>📊 My Progress</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E0F7FA' },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl, alignItems: 'center' },
  confettiContainer: {
    position: 'absolute',
    top: '20%',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  confettiPiece: {
    position: 'absolute',
    fontSize: FontSizes.xl,
  },
  rewardCard: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    ...Shadows.card,
    marginBottom: Spacing.lg,
  },
  headerBg: {
    backgroundColor: Colors.skyBlue,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  trophy: {
    fontSize: 80,
    marginBottom: Spacing.sm,
  },
  congrats: {
    fontSize: FontSizes.xxl,
    fontWeight: '900',
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  levelBadge: {
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    fontSize: FontSizes.md,
    fontWeight: '800',
    color: Colors.textDark,
    overflow: 'hidden',
  },
  charCelebration: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
    margin: Spacing.md,
    borderRadius: Radius.lg,
  },
  charEmoji: { fontSize: FontSizes.xxl },
  charName: { fontSize: FontSizes.md, fontWeight: '700', flex: 1 },
  starsSection: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderColor: '#F0F0F0',
  },
  sectionLabel: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.textMedium,
    marginBottom: Spacing.xs,
  },
  scoresSection: {
    padding: Spacing.md,
    borderTopWidth: 1,
    borderColor: '#F0F0F0',
    gap: Spacing.sm,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scoreName: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.textDark },
  scoreBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  scoreValue: { fontSize: FontSizes.md, fontWeight: '800' },
  stickerSection: {
    alignItems: 'center',
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderColor: '#F0F0F0',
  },
  sticker: { fontSize: 80, marginVertical: Spacing.md },
  stickerLabel: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: Colors.textDark,
  },
  emotionsCard: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  emotionsTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: Colors.textDark,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  emotionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    justifyContent: 'center',
  },
  emotionBadge: {
    alignItems: 'center',
    backgroundColor: Colors.skyBlueLight,
    borderRadius: Radius.lg,
    padding: Spacing.sm,
    width: 80,
  },
  emotionEmoji: { fontSize: FontSizes.xxl },
  emotionName: { fontSize: FontSizes.xs, fontWeight: '700', color: Colors.textMedium, marginTop: 2 },
  buttons: {
    width: '100%',
    gap: Spacing.md,
  },
  homeBtn: {
    backgroundColor: Colors.skyBlueDark,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...Shadows.button,
  },
  homeBtnText: { fontSize: FontSizes.xl, fontWeight: '900', color: Colors.white },
  progressBtn: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.skyBlueDark,
  },
  progressBtnText: { fontSize: FontSizes.xl, fontWeight: '800', color: Colors.skyBlueDark },
});
