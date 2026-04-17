import { Stack } from 'expo-router';

// Nested stack inside the Account tab.
// index.tsx → profile view
// edit.tsx  → edit profile (pushes on top, tab bar still visible)
export default function ProfileLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
