import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Menghilangkan header bawaan agar header custom maroon tampil rapi
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="menu/index" />
      <Stack.Screen name="menu/[id]" />
      <Stack.Screen name="camera" />
    </Stack>
  );
}