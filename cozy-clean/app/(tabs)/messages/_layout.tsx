import { Stack } from 'expo-router';

// Nested stack inside the Messaging tab.
// index.tsx  → conversation list
// [id].tsx   → individual chat (pushes on top, tab bar still visible)
export default function MessagesLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
