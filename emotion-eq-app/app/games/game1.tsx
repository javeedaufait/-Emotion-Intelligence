import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useGame } from '@/context/GameContext';
import FaceDisplay from '@/components/FaceDisplay';
import AnimatedFeedback from '@/components/AnimatedFeedback';
import ProgressBar from '@/components/ProgressBar';
import { Colors, FontSizes, Radius, Shadows, Spacing } from '@/constants/theme';

const QUESTIONS = [
  {
    emoji: '😊',
    emotionName: 'Happy',
    options: [
      { emoji: '😊', name: 'Happy', color: '#FFD700', bgColor: '#FFF9C4', correct: true },
      { emoji: '😢', name: 'Sad', color: '#4A90D9', bgColor: '#E3F2FD', correct: false },
      { emoji: '😡', name: 'Angry', color: '#E53935', bgColor: '#FFEBEE', correct: false },
      { emoji: '😲', name: 'Surprised', color: '#9C27B0', bgColor: '#F3E5F5', correct: false },
    ],
  },
  {
    emoji: '😢',
    emotionName: 'Sad',
    options: [
      { emoji: '🤩', name: 'Excited', color: '#FF6F00', bgColor: '#FFF3E0', correct: false },
      { emoji: '😢', name: 'Sad', color: '#4A90D9', bgColor: '#E3F2FD', correct: true },
      { emoji: '😊', name: 'Happy', color: '#FFD700', bgColor: '#FFF9C4', correct: false },
      { emoji: '😨', name: 'Scared', color: '#607D8B', bgColor: '#ECEFF1', correct: false },
    ],
  },
  {
    emoji: '😡',
    emotionName: 'Angry',
    options: [
      { emoji: '😊', name: 'Happy', color: '#FFD700', bgColor: '#FFF9C4', correct: false },
      { emoji: '😲', name: 'Surprised', color: '#9C27B0', bgColor: '#F3E5F5', correct: false },
      { emoji: '😡', name: 'Angry', color: '#E53935', bgColor: '#FFEBEE', correct: true },
      { emoji: '😢', name: 'Sad', color: '#4A90D9', bgColor: '#E3F2FD', correct: false },
    ],
  },
  {
    emoji: '😲',
    emotionName: 'Surprised',
    options: [
      { emoji: '😊', name: 'Happy', color: '#FFD700', bgColor: '#FFF9C4', correct: false },
      { emoji: '😡', name: 'Angry', color: '#E53935', bgColor: '#FFEBEE', correct: false },
      { emoji: '😨', name: 'Scared', color: '#607D8B', bgColor: '#ECEFF1', correct: false },
      { emoji: '😲', name: 'Surprised', color: '#9C27B0', bgColor: '#F3E5F5', correct: true },
    ],
  },
  {
    emoji: '🤩',
    emotionName: 'Excited',
    options: [
      { emoji: '🤩', name: 'Excited', color: '#FF6F00', bgColor: '#FFF3E0', correct: true },
      { emoji: '😊', name: 'Happy', color: '#FFD700', bgColor: '#FFF9C4', correct: false },
      { emoji: '😢', name: 'Sad', color: '#4A90D9', bgColor: '#E3F2FD', correct: false },
      { emoji: '😡', name: 'Angry', color: '#E53935', bgColor: '#FFEBEE', correct: false },
    ],
  },
];

export default function Game1Screen() {
  const { updateGameScore, completeGame, selectedCharacter } = useGame();
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const nextBtnOpacity = useRef(new Animated.Value(0)).current;

  const question = QUESTIONS[current];
  const total = QUESTIONS.length;

  const handleAnswer = (optionIndex: number) => {
    if (selected !== null) return;
    const isCorrect = question.options[optionIndex].correct;
    setSelected(optionIndex);
    setFeedbackCorrect(isCorrect);

    if (isCorrect) {
      setCorrectCount(c => c + 1);
      setFeedbackMsg(`Yay! That's ${question.emotionName}! 🎉`);
    } else {
      setFeedbackMsg(`Oops! Try again next time! 💪`);
    }
    setShowFeedback(true);

    Animated.timing(nextBtnOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  };

  const handleNext = () => {
    if (current < total - 1) {
      setCurrent(c => c + 1);
      setSelected(null);
      setShowFeedback(false);
      nextBtnOpacity.setValue(0);
    } else {
      updateGameScore(1, correctCount + (feedbackCorrect ? 1 : 0), total);
      completeGame(1);
      router.replace('/games/game2' as any);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>😊 Emotion Faces</Text>
        <Text style={styles.score}>⭐ {correctCount}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ProgressBar current={current} total={total} label={`Question ${current + 1} of ${total}`} />

        <View style={styles.questionBox}>
          <Text style={styles.questionText}>What emotion is this? 🤔</Text>
          <FaceDisplay emoji={question.emoji} size={90} />
        </View>

        <AnimatedFeedback
          visible={showFeedback}
          isCorrect={feedbackCorrect}
          message={feedbackMsg}
        />

        <View style={styles.optionsGrid}>
          {question.options.map((option, i) => {
            let state: 'default' | 'correct' | 'wrong' | 'disabled' = 'default';
            if (selected !== null) {
              if (option.correct) state = 'correct';
              else if (i === selected) state = 'wrong';
              else state = 'disabled';
            }

            return (
              <TouchableOpacity
                key={i}
                onPress={() => handleAnswer(i)}
                disabled={selected !== null}
                activeOpacity={0.8}
                style={[
                  styles.optionBtn,
                  { backgroundColor: option.bgColor, borderColor: option.color },
                  state === 'correct' && styles.optionCorrect,
                  state === 'wrong' && styles.optionWrong,
                  state === 'disabled' && styles.optionDisabled,
                ]}
              >
                <Text style={styles.optionEmoji}>{option.emoji}</Text>
                <Text style={[styles.optionLabel, { color: option.color }]}>{option.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {selectedCharacter && (
          <View style={[styles.charHint, { backgroundColor: selectedCharacter.bgColor }]}>
            <Text style={styles.charHintEmoji}>{selectedCharacter.emoji}</Text>
            <Text style={[styles.charHintText, { color: selectedCharacter.color }]}>
              {selected !== null
                ? selectedCharacter.encouragement[feedbackCorrect ? 0 : 1] ?? selectedCharacter.encouragement[0]
                : 'Choose the right emotion! 🌟'}
            </Text>
          </View>
        )}

        <Animated.View style={{ opacity: nextBtnOpacity }}>
          <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
            <Text style={styles.nextBtnText}>
              {current < total - 1 ? 'Next ➡️' : 'Finish Game 1! 🎉'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.skyBlueLight },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: '#FF6B9D',
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    ...Shadows.card,
  },
  backBtn: { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm },
  backText: { fontSize: FontSizes.md, color: Colors.white, fontWeight: '700' },
  title: { fontSize: FontSizes.lg, fontWeight: '900', color: Colors.white },
  score: { fontSize: FontSizes.xl, color: Colors.white },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  questionBox: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    marginVertical: Spacing.md,
    ...Shadows.card,
  },
  questionText: {
    fontSize: FontSizes.xl,
    fontWeight: '800',
    color: Colors.textDark,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginVertical: Spacing.md,
  },
  optionBtn: {
    width: '47%',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    minHeight: 100,
    ...Shadows.card,
  },
  optionCorrect: { borderColor: Colors.correct, backgroundColor: Colors.correctLight },
  optionWrong: { borderColor: Colors.wrong, backgroundColor: Colors.wrongLight },
  optionDisabled: { opacity: 0.5 },
  optionEmoji: { fontSize: FontSizes.emojiLg },
  optionLabel: { fontSize: FontSizes.md, fontWeight: '800', marginTop: Spacing.xs },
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
    backgroundColor: Colors.skyBlueDark,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...Shadows.button,
  },
  nextBtnText: { fontSize: FontSizes.xl, fontWeight: '900', color: Colors.white },
});
