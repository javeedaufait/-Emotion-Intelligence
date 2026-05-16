import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { Colors, FontSizes, Spacing } from '@/constants/theme';

interface StarsDisplayProps {
  count: number;
  total?: number;
  size?: number;
  animate?: boolean;
}

export default function StarsDisplay({ count, total = 3, size = FontSizes.xxl, animate = true }: StarsDisplayProps) {
  const starAnims = useRef([...Array(total)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (!animate) return;
    starAnims.forEach((anim, i) => anim.setValue(0));

    const animations = starAnims.slice(0, count).map((anim, i) =>
      Animated.sequence([
        Animated.delay(i * 400),
        Animated.spring(anim, { toValue: 1, tension: 80, friction: 5, useNativeDriver: true }),
      ])
    );
    Animated.parallel(animations).start();
  }, [count, animate]);

  return (
    <View style={styles.container}>
      {[...Array(total)].map((_, i) => {
        const scale = animate ? starAnims[i].interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) : 1;
        const opacity = animate ? starAnims[i] : 1;

        return (
          <Animated.Text
            key={i}
            style={[
              styles.star,
              { fontSize: size },
              { transform: [{ scale: scale as any }], opacity: opacity as any },
              i >= count && styles.emptyStar,
            ]}
          >
            {i < count ? '⭐' : '☆'}
          </Animated.Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  star: {
    color: Colors.gold,
  },
  emptyStar: {
    color: Colors.textLight,
    opacity: 0.4,
  },
});
