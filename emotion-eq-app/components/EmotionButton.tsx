import React, { useRef } from 'react';
import { TouchableOpacity, Text, StyleSheet, Animated, View } from 'react-native';
import { Colors, FontSizes, Radius, Shadows, Spacing } from '@/constants/theme';

interface EmotionButtonProps {
  emoji: string;
  label: string;
  color: string;
  bgColor: string;
  onPress: () => void;
  state?: 'default' | 'correct' | 'wrong' | 'disabled';
  size?: 'sm' | 'md' | 'lg';
}

export default function EmotionButton({
  emoji,
  label,
  color,
  bgColor,
  onPress,
  state = 'default',
  size = 'md',
}: EmotionButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 0.9, useNativeDriver: true, tension: 300, friction: 5 }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 300, friction: 8 }),
    ]).start();
    onPress();
  };

  const getBg = () => {
    if (state === 'correct') return Colors.correctLight;
    if (state === 'wrong') return Colors.wrongLight;
    return bgColor;
  };

  const getBorder = () => {
    if (state === 'correct') return Colors.correct;
    if (state === 'wrong') return Colors.wrong;
    return color;
  };

  const sizeStyle = size === 'lg' ? styles.lg : size === 'sm' ? styles.sm : styles.md;
  const emojiSize = size === 'lg' ? FontSizes.emojiLg : size === 'sm' ? FontSizes.xl : FontSizes.emoji;

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      disabled={state === 'disabled'}
      style={{ flex: 1, margin: Spacing.xs }}
    >
      <Animated.View
        style={[
          styles.button,
          sizeStyle,
          { backgroundColor: getBg(), borderColor: getBorder() },
          Shadows.button,
          { transform: [{ scale: scaleAnim }] },
          state === 'disabled' && styles.disabled,
        ]}
      >
        {state === 'correct' && <Text style={styles.stateBadge}>✓</Text>}
        {state === 'wrong' && <Text style={styles.stateBadgeWrong}>✗</Text>}
        <Text style={{ fontSize: emojiSize }}>{emoji}</Text>
        <Text style={[styles.label, { color: state === 'default' ? color : state === 'correct' ? Colors.correct : Colors.wrong }]}>
          {label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderWidth: 3,
  },
  sm: { minHeight: 90 },
  md: { minHeight: 120 },
  lg: { minHeight: 150 },
  label: {
    fontSize: FontSizes.md,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  disabled: {
    opacity: 0.5,
  },
  stateBadge: {
    position: 'absolute',
    top: 8,
    right: 10,
    fontSize: FontSizes.lg,
    color: Colors.correct,
    fontWeight: 'bold',
  },
  stateBadgeWrong: {
    position: 'absolute',
    top: 8,
    right: 10,
    fontSize: FontSizes.lg,
    color: Colors.wrong,
    fontWeight: 'bold',
  },
});
