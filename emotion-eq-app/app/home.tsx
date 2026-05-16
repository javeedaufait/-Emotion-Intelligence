import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useGame } from '@/context/GameContext';
import CharacterCard from '@/components/CharacterCard';
import { Colors, FontSizes, Radius, Shadows, Spacing } from '@/constants/theme';
import characters from '@/assets/data/characters.json';
import { Character } from '@/context/GameContext';

export default function HomeScreen() {
  const { selectedCharacter, setSelectedCharacter, resetSession, currentLevel } = useGame();
  const playBtnScale = useRef(new Animated.Value(1)).current;
  const titleY = useRef(new Animated.Value(-30)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    resetSession();
    Animated.parallel([
      Animated.spring(titleY, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.timing(titleOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();

    // Play button pulsing animation
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.spring(playBtnScale, { toValue: 1.05, tension: 120, friction: 8, useNativeDriver: true }),
        Animated.spring(playBtnScale, { toValue: 1, tension: 120, friction: 8, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const handlePlay = () => {
    if (!selectedCharacter) return;
    router.push('/games' as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Animated.View style={{ transform: [{ translateY: titleY }], opacity: titleOpacity }}>
          <Text style={styles.title}>🌈 Emotion</Text>
          <Text style={styles.titleAccent}>Adventure Land</Text>
        </Animated.View>
        <TouchableOpacity
          style={styles.progressBtn}
          onPress={() => router.push('/progress' as any)}
        >
          <Text style={styles.progressBtnText}>📊</Text>
        </TouchableOpacity>
      </View>

      {/* Level badge */}
      <View style={styles.levelBadge}>
        <Text style={styles.levelText}>⭐ Level {currentLevel}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Character selection */}
        <Text style={styles.sectionTitle}>Choose your friend! 👇</Text>
        <View style={styles.characterRow}>
          {(characters as Character[]).map(char => (
            <CharacterCard
              key={char.id}
              character={char}
              isSelected={selectedCharacter?.id === char.id}
              onSelect={setSelectedCharacter}
            />
          ))}
        </View>

        {/* Encouragement text */}
        {selectedCharacter && (
          <View style={[styles.encourageBox, { backgroundColor: selectedCharacter.bgColor, borderColor: selectedCharacter.color }]}>
            <Text style={styles.encourageEmoji}>{selectedCharacter.emoji}</Text>
            <Text style={[styles.encourageText, { color: selectedCharacter.color }]}>
              {selectedCharacter.encouragement[0]}
            </Text>
          </View>
        )}

        {/* Play button */}
        <Animated.View style={{ transform: [{ scale: playBtnScale }] }}>
          <TouchableOpacity
            style={[
              styles.playButton,
              !selectedCharacter && styles.playButtonDisabled,
            ]}
            onPress={handlePlay}
            disabled={!selectedCharacter}
            activeOpacity={0.85}
          >
            <Text style={styles.playButtonText}>🎮 Let's Play!</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Games preview */}
        <View style={styles.gamesPreview}>
          <Text style={styles.previewTitle}>🎯 Today's Adventures</Text>
          {[
            { icon: '😊', name: 'Emotion Faces', desc: 'Match the feelings!' },
            { icon: '📖', name: 'Story Time', desc: 'What would you do?' },
            { icon: '🎨', name: 'Mood Colors', desc: 'Feel the mood!' },
          ].map((game, i) => (
            <View key={i} style={styles.previewItem}>
              <Text style={styles.previewIcon}>{game.icon}</Text>
              <View>
                <Text style={styles.previewName}>{game.name}</Text>
                <Text style={styles.previewDesc}>{game.desc}</Text>
              </View>
              <Text style={styles.previewNum}>{i + 1}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.skyBlueLight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.skyBlue,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    ...Shadows.card,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: '900',
    color: Colors.white,
  },
  titleAccent: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: '#FFD700',
  },
  progressBtn: {
    padding: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: Radius.full,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBtnText: {
    fontSize: FontSizes.xl,
  },
  levelBadge: {
    alignSelf: 'center',
    backgroundColor: Colors.gold,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
    ...Shadows.card,
  },
  levelText: {
    fontSize: FontSizes.md,
    fontWeight: '800',
    color: Colors.textDark,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: Colors.textDark,
    textAlign: 'center',
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  characterRow: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  encourageBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 2,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  encourageEmoji: { fontSize: FontSizes.xl },
  encourageText: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    flex: 1,
  },
  playButton: {
    backgroundColor: Colors.skyBlueDark,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.xl,
    ...Shadows.button,
  },
  playButtonDisabled: {
    backgroundColor: Colors.neutral,
  },
  playButtonText: {
    fontSize: FontSizes.xxl,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 1,
  },
  gamesPreview: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.card,
  },
  previewTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: Colors.textDark,
    marginBottom: Spacing.md,
  },
  previewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  previewIcon: { fontSize: FontSizes.xxl },
  previewName: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.textDark,
  },
  previewDesc: {
    fontSize: FontSizes.sm,
    color: Colors.textMedium,
  },
  previewNum: {
    marginLeft: 'auto',
    fontSize: FontSizes.xl,
    fontWeight: '900',
    color: Colors.skyBlueDark,
  },
});
