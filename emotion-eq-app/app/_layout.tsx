import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GameProvider } from '@/context/GameContext';
import { Colors } from '@/constants/theme';

export default function RootLayout() {
  return (
    <GameProvider>
      <StatusBar style="light" backgroundColor={Colors.skyBlue} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.bgMain },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="home" />
        <Stack.Screen name="games/index" />
        <Stack.Screen name="games/game1" />
        <Stack.Screen name="games/game2" />
        <Stack.Screen name="games/game3" />
        <Stack.Screen name="reward" />
        <Stack.Screen name="progress" />
      </Stack>
    </GameProvider>
  );
}
