import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import { Colors, Radius, Shadows, Spacing, Typography } from '../../lib/constants';
import { DEMO_HOUSING_PREFERENCES, MOCK_ROOMMATES } from '../../lib/mockData';
import { getHousingPreferences } from '../../lib/supabase';
import {
  rankRoommateCandidates,
  scoreRoommateCompatibility,
} from '../../lib/roommateCompatibility';
import { useAuthStore } from '../../store/authStore';
import type { HousingPreferences, RoommateCandidate } from '../../types';

const formatBudget = (preferences: HousingPreferences) =>
  `$${preferences.budget_min.toLocaleString()} - $${preferences.budget_max.toLocaleString()}/mo`;

const formatDuration = (preferences: HousingPreferences) => {
  if (preferences.move_in_date && preferences.duration_months) {
    return `${new Date(preferences.move_in_date).toLocaleDateString()} for ${preferences.duration_months} mo`;
  }
  if (preferences.duration_months) return `${preferences.duration_months} months`;
  return null;
};

const titleCase = (value?: string | null) => {
  if (!value) return null;
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const getPreferenceSummary = (preferences: HousingPreferences | null) => {
  if (!preferences) return [];

  return [
    { label: 'Budget', value: formatBudget(preferences) },
    { label: 'Preferred dates', value: formatDuration(preferences) },
    { label: 'Sleep style', value: titleCase(preferences.sleep_style) },
    { label: 'Cleanliness', value: titleCase(preferences.cleanliness) },
    { label: 'Guests', value: titleCase(preferences.guest_preference) },
    { label: 'Noise', value: titleCase(preferences.noise_tolerance) },
    { label: 'Roommates', value: titleCase(preferences.roommate_count_preference) },
    { label: 'Room type', value: titleCase(preferences.room_type_preference) },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value));
};

function PreferenceSummary({ preferences }: { preferences: HousingPreferences | null }) {
  const summary = getPreferenceSummary(preferences);

  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryHeader}>
        <View style={styles.summaryIcon}>
          <Ionicons name="options-outline" size={18} color={Colors.white} />
        </View>
        <View style={styles.summaryTitleWrap}>
          <Text style={styles.summaryTitle}>Your roommate fit</Text>
          <Text style={styles.summarySubtitle}>Matches use your saved housing preferences</Text>
        </View>
      </View>

      {summary.length > 0 ? (
        <View style={styles.summaryGrid}>
          {summary.map((item) => (
            <View key={item.label} style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{item.label}</Text>
              <Text style={styles.summaryValue}>{item.value}</Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.emptySummary}>
          Add preferences during onboarding to make these matches sharper.
        </Text>
      )}
    </View>
  );
}

function RoommateCard({
  candidate,
  preferences,
}: {
  candidate: RoommateCandidate;
  preferences: HousingPreferences | null;
}) {
  const compatibility = scoreRoommateCompatibility(preferences, candidate);
  const reasons =
    compatibility.reasons.length > 0
      ? compatibility.reasons
      : ['Shared housing preferences available'];

  return (
    <TouchableOpacity
      style={styles.matchCard}
      activeOpacity={0.9}
      onPress={() => router.push(`/roommates/${candidate.id}` as never)}
    >
      <View style={styles.matchHeader}>
        <Avatar uri={candidate.avatar_url} name={candidate.name} size={52} />
        <View style={styles.matchTitleWrap}>
          <Text style={styles.matchName}>{candidate.name}</Text>
          {candidate.university ? (
            <Text style={styles.matchUniversity}>{candidate.university}</Text>
          ) : null}
          {candidate.major ? <Text style={styles.matchMajor}>{candidate.major}</Text> : null}
        </View>
        <Badge label={`${compatibility.score}%`} variant="success" />
      </View>

      <View style={styles.reasons}>
        {reasons.slice(0, 3).map((reason) => (
          <View key={reason} style={styles.reasonRow}>
            <Ionicons name="checkmark-circle" size={15} color={Colors.success} />
            <Text style={styles.reasonText}>{reason}</Text>
          </View>
        ))}
      </View>

      <View style={styles.viewProfileRow}>
        <Text style={styles.viewProfileText}>View profile</Text>
        <Ionicons name="arrow-forward" size={16} color={Colors.primary} />
      </View>
    </TouchableOpacity>
  );
}

export default function RoommatesScreen() {
  const { user, isGuest } = useAuthStore();
  const [preferences, setPreferences] = useState<HousingPreferences | null>(
    user?.preferences ?? (isGuest ? DEMO_HOUSING_PREFERENCES : null),
  );

  useEffect(() => {
    let cancelled = false;

    async function loadPreferences() {
      if (!user?.id || isGuest) {
        setPreferences(isGuest ? DEMO_HOUSING_PREFERENCES : null);
        return;
      }

      try {
        const { data, error } = await getHousingPreferences(user.id);
        if (!cancelled && !error) {
          setPreferences((data as HousingPreferences | null) ?? user.preferences ?? null);
        }
      } catch (e) {
        console.error('Roommate preferences fetch error:', e);
      }
    }

    loadPreferences();

    return () => {
      cancelled = true;
    };
  }, [isGuest, user?.id, user?.preferences]);

  const activePreferences = preferences ?? user?.preferences ?? (isGuest ? DEMO_HOUSING_PREFERENCES : null);
  const rankedRoommates = useMemo(
    () => rankRoommateCandidates(activePreferences, MOCK_ROOMMATES),
    [activePreferences],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={rankedRoommates}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RoommateCard candidate={item} preferences={activePreferences} />
        )}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.title}>Roommates</Text>
              <Text style={styles.subtitle}>People who fit your housing style</Text>
            </View>
            <PreferenceSummary preferences={activePreferences} />
            <Text style={styles.sectionTitle}>Best matches</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={52} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No roommate matches yet</Text>
            <Text style={styles.emptyText}>Check back after more profiles are available.</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {!activePreferences ? (
        <TouchableOpacity
          style={styles.editPreferences}
          onPress={() => router.push('/(auth)/onboarding/preferences')}
          activeOpacity={0.85}
        >
          <Text style={styles.editPreferencesText}>Add preferences</Text>
        </TouchableOpacity>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  listContent: {
    paddingBottom: Spacing.xl,
  },
  header: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  title: {
    ...Typography.h1,
    fontSize: 30,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  summaryCard: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
    padding: Spacing.md,
    ...Shadows.card,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: Spacing.md,
  },
  summaryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTitleWrap: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.white,
  },
  summarySubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 2,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  summaryItem: {
    width: '47%',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: Radius.md,
    padding: 10,
  },
  summaryLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.72)',
    marginBottom: 3,
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: 13,
    color: Colors.white,
    fontWeight: '600',
  },
  emptySummary: {
    fontSize: 14,
    color: Colors.white,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  matchCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    ...Shadows.card,
  },
  matchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  matchTitleWrap: {
    flex: 1,
  },
  matchName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  matchUniversity: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  matchMajor: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    marginTop: 3,
  },
  reasons: {
    marginTop: Spacing.md,
    gap: 7,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  reasonText: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
  },
  viewProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 5,
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  viewProfileText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing['2xl'],
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginTop: Spacing.md,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
  editPreferences: {
    position: 'absolute',
    right: Spacing.md,
    bottom: Spacing.md,
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.full,
    ...Shadows.subtle,
  },
  editPreferencesText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 13,
  },
});
