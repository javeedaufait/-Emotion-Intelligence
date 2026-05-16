import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Character {
  id: string;
  name: string;
  emoji: string;
  color: string;
  bgColor: string;
  tagline: string;
  personality: string;
  encouragement: string[];
}

export interface GameSession {
  game1Score: { correct: number; total: number };
  game2Score: { correct: number; total: number };
  game3Score: { correct: number; total: number };
  completedGames: number[];
  level: number;
}

export interface ProgressData {
  totalGamesPlayed: number;
  totalCorrect: number;
  totalAnswered: number;
  emotionsLearned: string[];
  levelsCompleted: number;
  stickersEarned: number;
}

interface GameContextType {
  selectedCharacter: Character | null;
  setSelectedCharacter: (char: Character) => void;
  gameSession: GameSession;
  updateGameScore: (game: 1 | 2 | 3, correct: number, total: number) => void;
  completeGame: (game: 1 | 2 | 3) => void;
  resetSession: () => void;
  progress: ProgressData;
  saveProgress: (session: GameSession) => void;
  currentLevel: number;
}

const defaultSession: GameSession = {
  game1Score: { correct: 0, total: 0 },
  game2Score: { correct: 0, total: 0 },
  game3Score: { correct: 0, total: 0 },
  completedGames: [],
  level: 1,
};

const defaultProgress: ProgressData = {
  totalGamesPlayed: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  emotionsLearned: [],
  levelsCompleted: 0,
  stickersEarned: 0,
};

const GameContext = createContext<GameContextType>({
  selectedCharacter: null,
  setSelectedCharacter: () => {},
  gameSession: defaultSession,
  updateGameScore: () => {},
  completeGame: () => {},
  resetSession: () => {},
  progress: defaultProgress,
  saveProgress: () => {},
  currentLevel: 1,
});

export const useGame = () => useContext(GameContext);

const PROGRESS_KEY = '@emotion_app_progress';
const LEVEL_KEY = '@emotion_app_level';

export function GameProvider({ children }: { children: ReactNode }) {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [gameSession, setGameSession] = useState<GameSession>(defaultSession);
  const [progress, setProgress] = useState<ProgressData>(defaultProgress);
  const [currentLevel, setCurrentLevel] = useState(1);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const savedProgress = await AsyncStorage.getItem(PROGRESS_KEY);
      const savedLevel = await AsyncStorage.getItem(LEVEL_KEY);
      if (savedProgress) setProgress(JSON.parse(savedProgress));
      if (savedLevel) setCurrentLevel(parseInt(savedLevel));
    } catch (e) {
      console.log('Error loading progress:', e);
    }
  };

  const updateGameScore = (game: 1 | 2 | 3, correct: number, total: number) => {
    setGameSession(prev => ({
      ...prev,
      [`game${game}Score`]: { correct, total },
    }));
  };

  const completeGame = (game: 1 | 2 | 3) => {
    setGameSession(prev => ({
      ...prev,
      completedGames: prev.completedGames.includes(game)
        ? prev.completedGames
        : [...prev.completedGames, game],
    }));
  };

  const resetSession = () => {
    setGameSession(defaultSession);
  };

  const saveProgress = async (session: GameSession) => {
    try {
      const totalCorrect =
        session.game1Score.correct +
        session.game2Score.correct +
        session.game3Score.correct;
      const totalAnswered =
        session.game1Score.total +
        session.game2Score.total +
        session.game3Score.total;

      const newProgress: ProgressData = {
        totalGamesPlayed: progress.totalGamesPlayed + 3,
        totalCorrect: progress.totalCorrect + totalCorrect,
        totalAnswered: progress.totalAnswered + totalAnswered,
        emotionsLearned: Array.from(
          new Set([
            ...progress.emotionsLearned,
            'Happy', 'Sad', 'Angry', 'Surprised', 'Excited', 'Scared',
          ])
        ),
        levelsCompleted: progress.levelsCompleted + 1,
        stickersEarned: progress.stickersEarned + 1,
      };

      const newLevel = currentLevel + 1;
      await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(newProgress));
      await AsyncStorage.setItem(LEVEL_KEY, String(newLevel));
      setProgress(newProgress);
      setCurrentLevel(newLevel);
    } catch (e) {
      console.log('Error saving progress:', e);
    }
  };

  return (
    <GameContext.Provider
      value={{
        selectedCharacter,
        setSelectedCharacter,
        gameSession,
        updateGameScore,
        completeGame,
        resetSession,
        progress,
        saveProgress,
        currentLevel,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
