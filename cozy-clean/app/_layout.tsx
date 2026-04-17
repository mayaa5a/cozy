import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, ActivityIndicator } from 'react-native';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Colors } from '../lib/constants';

export default function RootLayout() {
  const { initialize, isLoading, session, user, isGuest } = useAuthStore();

  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      const { setSession } = useAuthStore.getState();
      setSession(newSession);

      if (event === 'SIGNED_OUT') {
        router.replace('/(auth)/welcome');
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // Route guard — wait for init, then redirect
  useEffect(() => {
    if (isLoading) return;

    // Guest bypasses all auth checks
    if (isGuest) {
      router.replace('/');
      return;
    }

    if (!session) {
      router.replace('/(auth)/welcome');
      return;
    }

    if (!user?.role) {
      router.replace('/(auth)/onboarding/role');
      return;
    }

    router.replace('/');
  }, [isLoading, session, user, isGuest]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="listing/[id]"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="listing/create"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="roommates/[id]"
            options={{ animation: 'slide_from_right' }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
