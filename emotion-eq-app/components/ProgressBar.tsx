import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, Text } from 'react-native';
import { Colors, FontSizes, Radius, Spacing } from '@/constants/theme';

interface ProgressBarProps {
  current: number;
  total: number;
  label?: string;
  color?: string;
}

export default function ProgressBar({ current, total, label, color = Colors.skyBlueDark }: ProgressBarProps) {
  const widthAnim = useRef(new Animated.Value(0)).current;
  const percent = Math.min(current / total, 1);

  useEffect(() => {
    Animated.spring(widthAnim, {
      toValue: percent,
      tension: 60,
      friction: 8,
      useNativeDriver: false,
    }).start();
  }, [current, total]);

  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: color,
              width: widthAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
        <View style={styles.dotsContainer}>
          {[...Array(total)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i < current ? color : Colors.textLight },
              ]}
            />
          ))}
        </View>
      </View>
      <Text style={styles.count}>
        {current}/{total}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginVertical: Spacing.sm,
    alignItems: 'center',
  },
  label: {
    fontSize: FontSizes.sm,
    color: Colors.textMedium,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  track: {
    width: '100%',
    height: 16,
    backgroundColor: '#E0E0E0',
    borderRadius: Radius.full,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.full,
    position: 'absolute',
    left: 0,
  },
  dotsContainer: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  count: {
    fontSize: FontSizes.sm,
    color: Colors.textMedium,
    fontWeight: '700',
    marginTop: Spacing.xs,
  },
});
