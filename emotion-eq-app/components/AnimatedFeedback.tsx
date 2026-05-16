import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { Colors, FontSizes, Radius, Spacing } from '@/constants/theme';

interface AnimatedFeedbackProps {
  visible: boolean;
  isCorrect: boolean;
  message: string;
  emoji?: string;
}

export default function AnimatedFeedback({ visible, isCorrect, message, emoji }: AnimatedFeedbackProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, tension: 120, friction: 6, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 0, tension: 120, friction: 6, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        isCorrect ? styles.correct : styles.wrong,
        { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
      ]}
    >
      <Text style={styles.emoji}>{emoji || (isCorrect ? '🎉' : '💪')}</Text>
      <Text style={[styles.message, isCorrect ? styles.correctText : styles.wrongText]}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.md,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 3,
  },
  correct: {
    backgroundColor: Colors.correctLight,
    borderColor: Colors.correct,
  },
  wrong: {
    backgroundColor: Colors.wrongLight,
    borderColor: Colors.wrong,
  },
  emoji: {
    fontSize: FontSizes.xxxl,
    marginBottom: Spacing.xs,
  },
  message: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    textAlign: 'center',
  },
  correctText: {
    color: Colors.correct,
  },
  wrongText: {
    color: Colors.wrong,
  },
});
