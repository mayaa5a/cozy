import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../../components/ui/Button';
import { Colors, Spacing, Typography, Radius, Shadows } from '../../../lib/constants';
import { useAuthStore } from '../../../store/authStore';
import { supabase, createProfile } from '../../../lib/supabase';
import type { UserRole, User } from '../../../types';

interface RoleOption {
  role: UserRole;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
}

const OPTIONS: RoleOption[] = [
  {
    role: 'searcher',
    icon: 'search-outline',
    title: 'Looking for a place',
    subtitle: 'Browse subleases from other students and young professionals',
  },
  {
    role: 'leaser',
    icon: 'home-outline',
    title: 'I have a place to sublease',
    subtitle: 'Post your lease and find someone to take it over',
  },
];

export default function RoleScreen() {
  const [selected, setSelected] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);
  const { setUser, setIsOnboarded, setSession, session } = useAuthStore();

  const handleContinue = async () => {
    if (!selected) return;
    setLoading(true);

    try {
      // Session might be null if Supabase required email confirmation after signup.
      // Fall back to fetching it directly from Supabase so the button always works.
      let activeSession = session;
      if (!activeSession) {
        const { data } = await supabase.auth.getSession();
        activeSession = data.session;
        if (activeSession) setSession(activeSession);
      }

      if (activeSession) {
        const userName = activeSession.user.user_metadata?.name ?? 'User';
        const { data, error } = await createProfile(activeSession.user.id, userName, selected);

        if (error) {
          // Profile may already exist — try updating role
          await supabase
            .from('profiles')
            .update({ role: selected })
            .eq('id', activeSession.user.id);

          const { data: existing } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', activeSession.user.id)
            .single();

          if (existing) setUser(existing as User);
        } else if (data) {
          setUser(data as User);
        }
      }

      // Always mark as onboarded and navigate forward, even if the DB insert
      // failed (e.g. tables not yet created) — so the user isn't stuck.
      setIsOnboarded(true);

      if (selected === 'searcher') {
        router.replace('/(auth)/onboarding/preferences');
      } else {
        router.replace('/');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: '50%' }]} />
      </View>

      <View style={styles.content}>
        <Text style={styles.logo}>cozy</Text>
        <Text style={[Typography.h1, styles.title]}>I am...</Text>
        <Text style={[Typography.body, styles.subtitle]}>
          This helps us personalize your experience
        </Text>

        <View style={styles.options}>
          {OPTIONS.map((opt) => {
            const isSelected = selected === opt.role;
            return (
              <TouchableOpacity
                key={opt.role}
                style={[styles.card, isSelected && styles.cardSelected]}
                onPress={() => setSelected(opt.role)}
                activeOpacity={0.8}
              >
                <View style={[styles.iconCircle, isSelected && styles.iconCircleSelected]}>
                  <Ionicons
                    name={opt.icon}
                    size={28}
                    color={isSelected ? Colors.white : Colors.primary}
                  />
                </View>
                <View style={styles.cardText}>
                  <Text style={[styles.cardTitle, isSelected && styles.cardTitleSelected]}>
                    {opt.title}
                  </Text>
                  <Text style={[styles.cardSubtitle, isSelected && styles.cardSubtitleSelected]}>
                    {opt.subtitle}
                  </Text>
                </View>
                {isSelected && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          label="Continue"
          variant="primary"
          fullWidth
          disabled={!selected}
          loading={loading}
          onPress={handleContinue}
          icon="arrow-forward"
          iconPosition="right"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  progressTrack: {
    height: 4,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
  },
  content: { flex: 1, paddingHorizontal: Spacing.lg, paddingTop: Spacing.xl },
  logo: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: Spacing.lg,
    letterSpacing: -1,
  },
  title: { marginBottom: 8 },
  subtitle: { color: Colors.textSecondary, marginBottom: Spacing.xl },
  options: { gap: Spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    ...Shadows.subtle,
  },
  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryFaint,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryFaint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  iconCircleSelected: {
    backgroundColor: Colors.primary,
  },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  cardTitleSelected: { color: Colors.text },
  cardSubtitle: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  cardSubtitleSelected: { color: Colors.textSecondary },
  checkmark: { marginLeft: Spacing.sm },
  footer: { padding: Spacing.lg, paddingBottom: Spacing.lg },
});
