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

const MOOD_QUESTIONS = [
  {
    situation: 'You got a surprise gift! 🎁',
    emoji: '🎁',
    question: 'How do you feel?',
    options: [
      { emoji: '🤩', name: 'Excited', color: '#FF6F00', bgColor: '#FFF3E0', correct: true },
      { emoji: '😢', name: 'Sad', color: '#4A90D9', bgColor: '#E3F2FD', correct: false },
      { emoji: '😡', name: 'Angry', color: '#E53935', bgColor: '#FFEBEE', correct: false },
      { emoji: '😨', name: 'Scared', color: '#607D8B', bgColor: '#ECEFF1', correct: false },
    ],
    explanation: 'Gifts make us excited and happy! 🎉',
    bgGradient: '#FFF8E1',
  },
  {
    situation: 'You fell down and hurt your knee 🤕',
    emoji: '🤕',
    question: 'How do you feel?',
    options: [
      { emoji: '😊', name: 'Happy', color: '#FFD700', bgColor: '#FFF9C4', correct: false },
      { emoji: '😢', name: 'Sad', color: '#4A90D9', bgColor: '#E3F2FD', correct: true },
      { emoji: '🤩', name: 'Excited', color: '#FF6F00', bgColor: '#FFF3E0', correct: false },
      { emoji: '😲', name: 'Surprised', color: '#9C27B0', bgColor: '#F3E5F5', correct: false },
    ],
    explanation: 'Getting hurt makes us feel sad and want comfort.',
    bgGradient: '#E3F2FD',
  },
  {
    situation: 'A big loud noise woke you up! 💥',
    emoji: '💥',
    question: 'How do you feel?',
    options: [
      { emoji: '😊', name: 'Happy', color: '#FFD700', bgColor: '#FFF9C4', correct: false },
      { emoji: '😢', name: 'Sad', color: '#4A90D9', bgColor: '#E3F2FD', correct: false },
      { emoji: '😲', name: 'Surprised', color: '#9C27B0', bgColor: '#F3E5F5', correct: true },
      { emoji: '🤩', name: 'Excited', color: '#FF6F00', bgColor: '#FFF3E0', correct: false },
    ],
    explanation: 'Loud noises can shock and surprise us!',
    bgGradient: '#F3E5F5',
  },
];

export default function Game3Screen() {
  const { updateGameScore, completeGame, selectedCharacter } = useGame();
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const nextBtnOpacity = useRef(new Animated.Value(0)).current;
  const situationScale = useRef(new Animated.Value(1)).current;

  const q = MOOD_QUESTIONS[current];
  const total = MOOD_QUESTIONS.length;

  const handleAnswer = (index: number) => {
    if (selected !== null) return;
    const isCorrect = q.options[index].correct;
    setSelected(index);
    setFeedbackCorrect(isCorrect);
    setShowFeedback(true);
    if (isCorrect) setCorrectCount(c => c + 1);

    Animated.sequence([
      Animated.spring(situationScale, { toValue: 1.15, tension: 150, friction: 5, useNativeDriver: true }),
      Animated.spring(situationScale, { toValue: 1, tension: 150, friction: 8, useNativeDriver: true }),
    ]).start();

    Animated.timing(nextBtnOpacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  };

  const handleNext = () => {
    const finalCorrect = correctCount + (selected !== null && feedbackCorrect ? 0 : 0);
    if (current < total - 1) {
      setCurrent(c => c + 1);
      setSelected(null);
      setShowFeedback(false);
      nextBtnOpacity.setValue(0);
    } else {
      updateGameScore(3, correctCount, total);
      completeGame(3);
      router.replace('/reward' as any);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🎨 Mood Colors</Text>
        <Text style={styles.score}>⭐ {correctCount}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ProgressBar current={current} total={total} label={`Question ${current + 1} of ${total}`} color="#FF8F00" />

        {/* Situation card */}
        <View style={[styles.situationCard, { backgroundColor: q.bgGradient }]}>
          <Animated.Text style={[styles.situationEmoji, { transform: [{ scale: situationScale }] }]}>
            {q.emoji}
          </Animated.Text>
          <Text style={styles.situationText}>{q.situation}</Text>
          <View style={styles.questionBubble}>
            <Text style={styles.question}>{q.question}</Text>
          </View>
        </View>

        {/* Color-coded legend */}
        <View style={styles.colorLegend}>
          <Text style={styles.legendTitle}>🎨 Emotion Colors</Text>
          <View style={styles.legendRow}>
            {[
              { color: '#FFD700', label: 'Yellow = Happy' },
              { color: '#4A90D9', label: 'Blue = Sad' },
            ].map((item, i) => (
              <View key={i} style={styles.legendItem}>
                <View style={[styles.colorDot, { backgroundColor: item.color }]} />
                <Text style={styles.legendLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Feedback */}
        {showFeedback && (
          <AnimatedFeedback
            visible={showFeedback}
            isCorrect={feedbackCorrect}
            message={feedbackCorrect ? q.explanation : 'Think about how it makes you feel! 💭'}
          />
        )}

        {/* Options grid */}
        <View style={styles.optionsGrid}>
          {q.options.map((option, i) => {
            let borderColor = option.color;
            let bgColor = option.bgColor;
            let opacity = 1;

            if (selected !== null) {
              if (option.correct) {
                borderColor = Colors.correct;
                bgColor = Colors.correctLight;
              } else if (i === selected) {
                borderColor = Colors.wrong;
                bgColor = Colors.wrongLight;
              } else {
                opacity = 0.4;
              }
            }

            return (
              <TouchableOpacity
                key={i}
                onPress={() => handleAnswer(i)}
                disabled={selected !== null}
                activeOpacity={0.8}
                style={[
                  styles.optionBtn,
                  { backgroundColor: bgColor, borderColor, opacity },
                ]}
              >
                <Text style={styles.optionEmoji}>{option.emoji}</Text>
                <Text style={[styles.optionLabel, { color: borderColor }]}>{option.name}</Text>
                {selected !== null && option.correct && (
                  <Text style={styles.correctCheck}>✓</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {selectedCharacter && (
          <View style={[styles.charHint, { backgroundColor: selectedCharacter.bgColor }]}>
            <Text style={styles.charHintEmoji}>{selectedCharacter.emoji}</Text>
            <Text style={[styles.charHintText, { color: selectedCharacter.color }]}>
              {selected === null
                ? 'What feeling matches this situation? 🌈'
                : feedbackCorrect
                ? selectedCharacter.encouragement[0]
                : 'It\'s okay! Feelings can be tricky! 💜'}
            </Text>
          </View>
        )}

        <Animated.View style={{ opacity: nextBtnOpacity }}>
          <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
            <Text style={styles.nextBtnText}>
              {current < total - 1 ? 'Next ➡️' : '🎉 Finish & Get Reward!'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF3E0' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: '#FF8F00',
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    ...Shadows.card,
  },
  backBtn: { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm },
  backText: { fontSize: FontSizes.md, color: Colors.white, fontWeight: '700' },
  title: { fontSize: FontSizes.lg, fontWeight: '900', color: Colors.white },
  score: { fontSize: FontSizes.xl, color: Colors.white },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  situationCard: {
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    marginVertical: Spacing.md,
    ...Shadows.card,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  situationEmoji: { fontSize: 80, marginBottom: Spacing.sm },
  situationText: {
    fontSize: FontSizes.xl,
    fontWeight: '700',
    color: Colors.textDark,
    textAlign: 'center',
    marginBottom: Spacing.md,
    lineHeight: 30,
  },
  questionBubble: {
    backgroundColor: 'rgba(255,143,0,0.15)',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  question: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: '#E65100',
  },
  colorLegend: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  legendTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: Spacing.xs,
  },
  legendRow: { flexDirection: 'row', gap: Spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  colorDot: { width: 16, height: 16, borderRadius: 8 },
  legendLabel: { fontSize: FontSizes.sm, color: Colors.textMedium, fontWeight: '600' },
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
    minHeight: 110,
    ...Shadows.card,
  },
  optionEmoji: { fontSize: FontSizes.emojiLg },
  optionLabel: { fontSize: FontSizes.md, fontWeight: '800', marginTop: Spacing.xs },
  correctCheck: {
    position: 'absolute',
    top: 8,
    right: 10,
    fontSize: FontSizes.lg,
    color: Colors.correct,
    fontWeight: 'bold',
  },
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
    backgroundColor: '#FF8F00',
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    ...Shadows.button,
  },
  nextBtnText: { fontSize: FontSizes.xl, fontWeight: '900', color: Colors.white },
});
