import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated, View } from 'react-native';
import { Character } from '@/context/GameContext';
import { Colors, FontSizes, Radius, Shadows, Spacing } from '@/constants/theme';

interface CharacterCardProps {
  character: Character;
  isSelected: boolean;
  onSelect: (character: Character) => void;
}

export default function CharacterCard({ character, isSelected, onSelect }: CharacterCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isSelected) {
      Animated.sequence([
        Animated.spring(scaleAnim, { toValue: 1.1, useNativeDriver: true, tension: 200, friction: 5 }),
        Animated.spring(scaleAnim, { toValue: 1.05, useNativeDriver: true, tension: 200, friction: 8 }),
      ]).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(bounceAnim, { toValue: -6, duration: 500, useNativeDriver: true }),
          Animated.timing(bounceAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
        ])
      ).start();
    } else {
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 200, friction: 8 }).start();
      bounceAnim.setValue(0);
    }
  }, [isSelected]);

  return (
    <TouchableOpacity
      onPress={() => onSelect(character)}
      activeOpacity={0.8}
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.card,
          { backgroundColor: character.bgColor },
          isSelected && { borderColor: character.color, borderWidth: 3 },
          { transform: [{ scale: scaleAnim }, { translateY: bounceAnim }] },
          Shadows.card,
        ]}
      >
        {isSelected && (
          <View style={[styles.selectedBadge, { backgroundColor: character.color }]}>
            <Text style={styles.checkmark}>✓</Text>
          </View>
        )}
        <Text style={styles.emoji}>{character.emoji}</Text>
        <Text style={[styles.name, { color: character.color }]}>{character.name}</Text>
        <Text style={styles.tagline}>{character.tagline}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    margin: Spacing.sm,
  },
  card: {
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.sm,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: 190,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: Colors.white,
    fontSize: FontSizes.sm,
    fontWeight: 'bold',
  },
  emoji: {
    fontSize: 56,
    lineHeight: 68,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  name: {
    fontSize: FontSizes.sm,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  tagline: {
    fontSize: FontSizes.xs,
    color: Colors.textMedium,
    textAlign: 'center',
  },
});
