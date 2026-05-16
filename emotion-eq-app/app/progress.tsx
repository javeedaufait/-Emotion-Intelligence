import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useGame } from '@/context/GameContext';
import { Colors, FontSizes, Radius, Shadows, Spacing } from '@/constants/theme';

export default function ProgressScreen() {
  const { progress, currentLevel } = useGame();

  const accuracy = progress.totalAnswered > 0
    ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
    : 0;

  const stats = [
    { label: 'Games Played', value: String(progress.totalGamesPlayed), emoji: '🎮' },
    { label: 'Correct Answers', value: `${progress.totalCorrect}/${progress.totalAnswered}`, emoji: '✅' },
    { label: 'Accuracy', value: `${accuracy}%`, emoji: '🎯' },
    { label: 'Levels Done', value: String(progress.levelsCompleted), emoji: '🏆' },
    { label: 'Stickers Earned', value: String(progress.stickersEarned), emoji: '🎨' },
    { label: 'Current Level', value: String(currentLevel), emoji: '⭐' },
  ];

  const getAccuracyMessage = () => {
    if (accuracy >= 80) return 'Amazing! Your child is excelling! 🌟';
    if (accuracy >= 60) return 'Great progress! Keep practicing! 💪';
    if (accuracy >= 40) return 'Good effort! Consistency is key! 🌱';
    return 'Just getting started! Every game helps! 🚀';
  };

  const getStarRating = () => {
    if (accuracy >= 80) return 3;
    if (accuracy >= 60) return 2;
    return 1;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>📊 Progress Report</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Parent note */}
        <View style={styles.parentNote}>
          <Text style={styles.parentNoteIcon}>👨‍👩‍👧</Text>
          <View>
            <Text style={styles.parentNoteTitle}>For Parents</Text>
            <Text style={styles.parentNoteText}>Track your child's EQ journey!</Text>
          </View>
        </View>

        {/* Overall rating */}
        <View style={styles.ratingCard}>
          <Text style={styles.ratingTitle}>Overall Performance</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3].map(i => (
              <Text key={i} style={[styles.starIcon, i > getStarRating() && styles.starEmpty]}>
                {i <= getStarRating() ? '⭐' : '☆'}
              </Text>
            ))}
          </View>
          <Text style={styles.ratingMessage}>{getAccuracyMessage()}</Text>
        </View>

        {/* Stats grid */}
        <Text style={styles.sectionTitle}>📈 Stats</Text>
        <View style={styles.statsGrid}>
          {stats.map((stat, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={styles.statEmoji}>{stat.emoji}</Text>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Emotions learned */}
        {progress.emotionsLearned.length > 0 && (
          <View style={styles.emotionsCard}>
            <Text style={styles.sectionTitle}>🌈 Emotions Learned</Text>
            <View style={styles.emotionsGrid}>
              {[
                { name: 'Happy', emoji: '😊', color: '#FFD700' },
                { name: 'Sad', emoji: '😢', color: '#4A90D9' },
                { name: 'Angry', emoji: '😡', color: '#E53935' },
                { name: 'Surprised', emoji: '😲', color: '#9C27B0' },
                { name: 'Excited', emoji: '🤩', color: '#FF6F00' },
                { name: 'Scared', emoji: '😨', color: '#607D8B' },
              ].map((em, i) => (
                <View key={i} style={[styles.emotionBadge, {
                  backgroundColor: `${em.color}22`,
                  borderColor: em.color,
                }]}>
                  <Text style={styles.emotionEmoji}>{em.emoji}</Text>
                  <Text style={[styles.emotionName, { color: em.color }]}>{em.name}</Text>
                  <Text style={styles.checkmark}>✓</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>💡 Tips for Parents</Text>
          {[
            'Play together to discuss emotions',
            'Praise effort, not just correct answers',
            'Use game scenarios in daily life',
            'Play daily for best results',
          ].map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <Text style={styles.tipDot}>●</Text>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>

        {/* No data state */}
        {progress.totalGamesPlayed === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎮</Text>
            <Text style={styles.emptyText}>No games played yet!</Text>
            <Text style={styles.emptySubtext}>Play some games to see progress here.</Text>
            <TouchableOpacity style={styles.playNowBtn} onPress={() => router.replace('/home' as any)}>
              <Text style={styles.playNowText}>Play Now! 🚀</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bgMain },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: '#5C6BC0',
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    ...Shadows.card,
  },
  backBtn: { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm },
  backText: { fontSize: FontSizes.md, color: Colors.white, fontWeight: '700' },
  title: { fontSize: FontSizes.lg, fontWeight: '900', color: Colors.white },
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  parentNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8EAF6',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    borderWidth: 2,
    borderColor: '#9FA8DA',
  },
  parentNoteIcon: { fontSize: FontSizes.xxl },
  parentNoteTitle: { fontSize: FontSizes.md, fontWeight: '800', color: '#3949AB' },
  parentNoteText: { fontSize: FontSizes.sm, color: '#5C6BC0' },
  ratingCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  ratingTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },
  starsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  starIcon: { fontSize: FontSizes.xxxl },
  starEmpty: { opacity: 0.3 },
  ratingMessage: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: '#3949AB',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: Colors.textDark,
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statCard: {
    width: '31%',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.card,
  },
  statEmoji: { fontSize: FontSizes.xl },
  statValue: { fontSize: FontSizes.xl, fontWeight: '900', color: '#3949AB', marginTop: 2 },
  statLabel: { fontSize: FontSizes.xs, color: Colors.textMedium, textAlign: 'center', marginTop: 2 },
  emotionsCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  emotionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  emotionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: 2,
    gap: Spacing.xs,
  },
  emotionEmoji: { fontSize: FontSizes.md },
  emotionName: { fontSize: FontSizes.sm, fontWeight: '700' },
  checkmark: { fontSize: FontSizes.sm, color: Colors.correct, fontWeight: 'bold' },
  tipsCard: {
    backgroundColor: '#FFFDE7',
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 2,
    borderColor: '#FFF176',
    marginBottom: Spacing.lg,
  },
  tipsTitle: {
    fontSize: FontSizes.lg,
    fontWeight: '800',
    color: '#F57F17',
    marginBottom: Spacing.md,
  },
  tipRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xs, alignItems: 'flex-start' },
  tipDot: { color: '#F57F17', fontWeight: 'bold', fontSize: FontSizes.sm, marginTop: 2 },
  tipText: { fontSize: FontSizes.md, color: '#5D4037', flex: 1 },
  emptyState: {
    alignItems: 'center',
    padding: Spacing.xxl,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    ...Shadows.card,
  },
  emptyEmoji: { fontSize: 80 },
  emptyText: { fontSize: FontSizes.xl, fontWeight: '800', color: Colors.textDark, marginTop: Spacing.md },
  emptySubtext: { fontSize: FontSizes.md, color: Colors.textMedium, textAlign: 'center', marginTop: Spacing.xs },
  playNowBtn: {
    backgroundColor: Colors.skyBlueDark,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.lg,
    ...Shadows.button,
  },
  playNowText: { fontSize: FontSizes.lg, fontWeight: '900', color: Colors.white },
});
