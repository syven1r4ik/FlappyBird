import { ScoreProvider } from "@/hooks/useScore";
import { AudioProvider } from "@/hooks/useSound";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
  <ScoreProvider>
    <AudioProvider>
      <Stack screenOptions={{headerShown: false}}>
        <Stack.Screen name="(tabs)"></Stack.Screen>
      </Stack>
    </AudioProvider>
  </ScoreProvider>
  );
}
