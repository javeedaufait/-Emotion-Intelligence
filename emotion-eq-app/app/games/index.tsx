import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useGame } from '@/context/GameContext';
import { Colors, FontSizes, Radius, Shadows, Spacing } from '@/constants/theme';

const GAMES = [
  {
    id: 1,
    name: 'Emotion Faces',
    emoji: '😊',
    desc: 'Match the face to the feeling!',
    color: '#FF6B9D',
    bgColor: '#FFD6E7',
    route: '/games/game1',
  },
  {
    id: 2,
    name: 'Story Time',
    emoji: '📖',
    desc: 'What would you do?',
    color: '#43A047',
    bgColor: '#C8E6C9',
    route: '/games/game2',
  },
  {
    id: 3,
    name: 'Mood Colors',
    emoji: '🎨',
    desc: 'How does it make you feel?',
    color: '#FF8F00',
    bgColor: '#FFF3E0',
    route: '/games/game3',
  },
];

export default function GamesIndexScreen() {
  const { gameSession, selectedCharacter } = useGame();
  const cardAnims = useRef(GAMES.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.stagger(150, cardAnims.map(anim =>
      Animated.spring(anim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true })
    )).start();
  }, []);

  const handleStart = () => {
    router.push('/games/game1');
  };

  const completedCount = gameSession.completedGames.length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Choose a Game! 🎯</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Character guide */}
        {selectedCharacter && (
          <View style={[styles.characterGuide, { backgroundColor: selectedCharacter.bgColor }]}>
            <Text style={styles.charEmoji}>{selectedCharacter.emoji}</Text>
            <Text style={[styles.charText, { color: selectedCharacter.color }]}>
              {completedCount === 0
                ? `Let's play all 3 games! Ready?`
                : completedCount < 3
                ? `${3 - completedCount} more to go!`
                : `Amazing! All done! 🎉`}
            </Text>
          </View>
        )}

        {/* Progress */}
        <View style={styles.progressRow}>
          {[1, 2, 3].map(n => (
            <View
              key={n}
              style={[
                styles.progressDot,
                gameSession.completedGames.includes(n)
                  ? styles.progressDotDone
                  : styles.progressDotTodo,
              ]}
            >
              <Text style={styles.progressDotText}>
                {gameSession.completedGames.includes(n) ? '✓' : n}
              </Text>
            </View>
          ))}
          <View style={[styles.progressLine, { flex: 1 }]} />
        </View>

        {/* Game cards */}
        {GAMES.map((game, i) => {
          const isDone = gameSession.completedGames.includes(game.id);
          const scale = cardAnims[i].interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });
          const opacity = cardAnims[i];

          return (
            <Animated.View key={game.id} style={{ transform: [{ scale }], opacity }}>
              <TouchableOpacity
                onPress={() => router.push(game.route as any)}
                activeOpacity={0.85}
                style={[
                  styles.gameCard,
                  { backgroundColor: game.bgColor, borderColor: game.color },
                  isDone && styles.gameCardDone,
                ]}
              >
                <Text style={styles.gameEmoji}>{game.emoji}</Text>
                <View style={styles.gameInfo}>
                  <Text style={[styles.gameName, { color: game.color }]}>{game.name}</Text>
                  <Text style={styles.gameDesc}>{game.desc}</Text>
                </View>
                {isDone ? (
                  <View style={[styles.doneCircle, { backgroundColor: Colors.correct }]}>
                    <Text style={styles.doneText}>✓</Text>
                  </View>
                ) : (
                  <Text style={[styles.gameNum, { color: game.color }]}>{game.id}</Text>
                )}
              </TouchableOpacity>
            </Animated.View>
          );
        })}

        {/* Start button */}
        <TouchableOpacity
          style={styles.startBtn}
          onPress={handleStart}
          activeOpacity={0.85}
        >
          <Text style={styles.startBtnText}>
            {completedCount === 0 ? '🚀 Start Game 1!' : completedCount < 3 ? '▶️ Continue!' : '🎉 Play Again!'}
          </Text>
        </TouchableOpacity>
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
    paddingVertical: Spacing.md,
    backgroundColor: Colors.skyBlue,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    ...Shadows.card,
  },
  backBtn: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  backText: {
    fontSize: FontSizes.md,
    color: Colors.white,
    fontWeight: '700',
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: '900',
    color: Colors.white,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  characterGuide: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  charEmoji: { fontSize: FontSizes.xxl },
  charText: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    flex: 1,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  progressDot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  progressDotDone: { backgroundColor: Colors.correct },
  progressDotTodo: { backgroundColor: Colors.white },
  progressDotText: {
    fontSize: FontSizes.md,
    fontWeight: '800',
    color: Colors.textDark,
  },
  progressLine: {
    height: 3,
    backgroundColor: Colors.skyBlueDark,
    borderRadius: 2,
  },
  gameCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    borderWidth: 3,
    marginBottom: Spacing.md,
    ...Shadows.card,
    gap: Spacing.md,
  },
  gameCardDone: {
    opacity: 0.75,
  },
  gameEmoji: {
    fontSize: FontSizes.emojiLg,
  },
  gameInfo: { flex: 1 },
  gameName: {
    fontSize: FontSizes.xl,
    fontWeight: '800',
    marginBottom: 2,
  },
  gameDesc: {
    fontSize: FontSizes.sm,
    color: Colors.textMedium,
  },
  gameNum: {
    fontSize: FontSizes.xxxl,
    fontWeight: '900',
  },
  doneCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    color: Colors.white,
    fontSize: FontSizes.xl,
    fontWeight: '800',
  },
  startBtn: {
    backgroundColor: Colors.skyBlueDark,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    marginTop: Spacing.md,
    ...Shadows.button,
  },
  startBtnText: {
    fontSize: FontSizes.xxl,
    fontWeight: '900',
    color: Colors.white,
  },
});
