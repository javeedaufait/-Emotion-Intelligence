import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useGame } from '@/context/GameContext';
import AnimatedFeedback from '@/components/AnimatedFeedback';
import ProgressBar from '@/components/ProgressBar';
import { Colors, FontSizes, Radius, Shadows, Spacing } from '@/constants/theme';
import storiesData from '@/assets/data/stories.json';

const STORIES = storiesData.slice(0, 3);

export default function Game2Screen() {
  const { updateGameScore, completeGame, selectedCharacter } = useGame();
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const nextBtnOpacity = useRef(new Animated.Value(0)).current;
  const illustrationScale = useRef(new Animated.Value(1)).current;

  const story = STORIES[current];
  const total = STORIES.length;

  const handleAnswer = (index: number) => {
    if (selected !== null) return;
    const isCorrect = index === story.correctIndex;
    setSelected(index);
    setFeedbackCorrect(isCorrect);
    setShowFeedback(true);
    if (isCorrect) setCorrectCount(c => c + 1);

    Animated.sequence([
      Animated.spring(illustrationScale, { toValue: 1.2, tension: 150, friction: 5, useNativeDriver: true }),
      Animated.spring(illustrationScale, { toValue: 1, tension: 150, friction: 8, useNativeDriver: true }),
    ]).start();

    Animated.timing(nextBtnOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  };

  const handleNext = () => {
    if (current < total - 1) {
      setCurrent(c => c + 1);
      setSelected(null);
      setShowFeedback(false);
      nextBtnOpacity.setValue(0);
    } else {
      updateGameScore(2, correctCount + (feedbackCorrect ? 1 : 0), total);
      completeGame(2);
      router.replace('/games/game3' as any);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>📖 Story Time</Text>
        <Text style={styles.score}>⭐ {correctCount}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ProgressBar current={current} total={total} label={`Story ${current + 1} of ${total}`} color="#43A047" />

        {/* Story card */}
        <View style={styles.storyCard}>
          <Animated.Text style={[styles.illustration, { transform: [{ scale: illustrationScale }] }]}>
            {story.illustration}
          </Animated.Text>
          <Text style={styles.situation}>{story.situation}</Text>
          <View style={styles.questionBubble}>
            <Text style={styles.question}>{story.question}</Text>
          </View>
        </View>

        {/* Feedback */}
        {showFeedback && (
          <AnimatedFeedback
            visible={showFeedback}
            isCorrect={feedbackCorrect}
            message={feedbackCorrect ? story.explanation : 'Think about how your friend feels! 💭'}
            emoji={feedbackCorrect ? story.positiveEmoji : '💭'}
          />
        )}

        {/* Options */}
        <View style={styles.optionsList}>
          {story.options.map((option, i) => {
            let optStyle = styles.optionDefault;
            let textColor = Colors.textDark;

            if (selected !== null) {
              if (i === story.correctIndex) {
                optStyle = styles.optionCorrect;
                textColor = Colors.correct;
              } else if (i === selected) {
                optStyle = styles.optionWrong;
                textColor = Colors.wrong;
              } else {
                optStyle = styles.optionDisabled;
              }
            }

            return (
              <TouchableOpacity
                key={i}
                onPress={() => handleAnswer(i)}
                disabled={selected !== null}
                activeOpacity={0.85}
                style={[styles.optionBtn, optStyle]}
              >
                <Text style={styles.optionEmoji}>{option.emoji}</Text>
                <Text style={[styles.optionText, { color: textColor }]}>{option.text}</Text>
                {selected !== null && i === story.correctIndex && (
                  <Text style={styles.correctCheck}>✓</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Character hint */}
        {selectedCharacter && (
          <View style={[styles.charHint, { backgroundColor: selectedCharacter.bgColor }]}>
            <Text style={styles.charHintEmoji}>{selectedCharacter.emoji}</Text>
            <Text style={[styles.charHintText, { color: selectedCharacter.color }]}>
              {selected === null
                ? 'Think carefully! What would a kind friend do? 💚'
                : feedbackCorrect
                ? selectedCharacter.encouragement[0]
                : 'We learn something new every day! 🌟'}
            </Text>
          </View>
        )}

        <Animated.View style={{ opacity: nextBtnOpacity }}>
          <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
            <Text style={styles.nextBtnText}>
              {current < total - 1 ? 'Next Story ➡️' : 'Finish Game 2! 🎉'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E8F5E9' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: '#43A047',
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    ...Shadows.card,
  },
  backBtn: { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm },
  backText: { fontSize: FontSizes.md, color: Colors.white, fontWeight: '700' },
  title: { fontSize: FontSizes.lg, fontWeight: '900', color: Colors.white },
  score: { fontSize: FontSizes.xl, color: Colors.white },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  storyCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    marginVertical: Spacing.md,
    ...Shadows.card,
    borderWidth: 2,
    borderColor: '#C8E6C9',
  },
  illustration: {
    fontSize: 80,
    marginBottom: Spacing.sm,
  },
  situation: {
    fontSize: FontSizes.lg,
    fontWeight: '700',
    color: Colors.textDark,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: Spacing.md,
  },
  questionBubble: {
    backgroundColor: '#C8E6C9',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  question: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: '#2E7D32',
    textAlign: 'center',
  },
  optionsList: {
    gap: Spacing.sm,
    marginVertical: Spacing.md,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 3,
    gap: Spacing.md,
    ...Shadows.card,
  },
  optionDefault: { backgroundColor: Colors.white, borderColor: '#C8E6C9' },
  optionCorrect: { backgroundColor: Colors.correctLight, borderColor: Colors.correct },
  optionWrong: { backgroundColor: Colors.wrongLight, borderColor: Colors.wrong },
  optionDisabled: { backgroundColor: '#F5F5F5', borderColor: '#E0E0E0', opacity: 0.6 },
  optionEmoji: { fontSize: FontSizes.xxl },
  optionText: { fontSize: FontSizes.lg, fontWeight: '700', flex: 1 },
  correctCheck: { fontSize: FontSizes.xl, color: Colors.correct, fontWeight: 'bold' },
  charHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
  },
  charHintEmoji: { fontSize: FontSizes.xl },
  charHintText: { fontSize: FontSizes.md, fontWeight: '700', flex: 1 },
  nextBtn: {
    backgroundColor: '#43A047',
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...Shadows.button,
  },
  nextBtnText: { fontSize: FontSizes.xl, fontWeight: '900', color: Colors.white },
});
