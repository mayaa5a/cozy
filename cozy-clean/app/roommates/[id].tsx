import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Colors, Radius, Shadows, Spacing, Typography, AMENITY_META } from '../../lib/constants';
import { DEMO_HOUSING_PREFERENCES, MOCK_LISTINGS, MOCK_ROOMMATES } from '../../lib/mockData';
import { getHousingPreferences } from '../../lib/supabase';
import { scoreRoommateCompatibility } from '../../lib/roommateCompatibility';
import { formatAvailability, formatPricePerMonth } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';
import { useRoommatesStore } from '../../store/roommatesStore';
import type { HousingPreferences, Listing, RoommateCandidate } from '../../types';

const titleCase = (value?: string | null) => {
  if (!value) return null;
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatBudget = (preferences: HousingPreferences) =>
  `$${preferences.budget_min.toLocaleString()} - $${preferences.budget_max.toLocaleString()}/mo`;

const formatDuration = (preferences: HousingPreferences) => {
  if (preferences.move_in_date && preferences.duration_months) {
    return `${new Date(preferences.move_in_date).toLocaleDateString()} for ${preferences.duration_months} mo`;
  }
  if (preferences.duration_months) return `${preferences.duration_months} months`;
  return 'Flexible';
};

const getPreferenceRows = (preferences: HousingPreferences) => [
  { icon: 'cash-outline', label: 'Budget', value: formatBudget(preferences) },
  { icon: 'calendar-outline', label: 'Preferred dates', value: formatDuration(preferences) },
  { icon: 'location-outline', label: 'Location', value: preferences.location_preference || 'Flexible' },
  { icon: 'moon-outline', label: 'Sleep style', value: titleCase(preferences.sleep_style) ?? 'Flexible' },
  { icon: 'sparkles-outline', label: 'Cleanliness', value: titleCase(preferences.cleanliness) ?? 'Flexible' },
  { icon: 'people-outline', label: 'Guests', value: titleCase(preferences.guest_preference) ?? 'Flexible' },
  { icon: 'volume-low-outline', label: 'Noise', value: titleCase(preferences.noise_tolerance) ?? 'Flexible' },
  { icon: 'person-add-outline', label: 'Roommates', value: titleCase(preferences.roommate_count_preference) ?? 'Flexible' },
  { icon: 'home-outline', label: 'Room type', value: titleCase(preferences.room_type_preference) ?? 'Flexible' },
  {
    icon: 'heart-outline',
    label: 'Amenities',
    value:
      preferences.amenity_preferences
        .map((amenity) => AMENITY_META[amenity]?.label)
        .filter(Boolean)
        .join(', ') || 'Flexible',
  },
];

const getSocials = (candidate: RoommateCandidate) =>
  [
    { key: 'instagram', label: 'Instagram', icon: 'logo-instagram', url: candidate.social_links?.instagram },
    { key: 'linkedin', label: 'LinkedIn', icon: 'logo-linkedin', url: candidate.social_links?.linkedin },
    { key: 'tiktok', label: 'TikTok', icon: 'logo-tiktok', url: candidate.social_links?.tiktok },
  ].filter((item): item is { key: string; label: string; icon: string; url: string } => Boolean(item.url));

function PropertyCard({ listing }: { listing: Listing }) {
  return (
    <TouchableOpacity
      style={styles.propertyCard}
      activeOpacity={0.88}
      onPress={() => router.push(`/listing/${listing.id}`)}
    >
      <Image source={{ uri: listing.images[0] }} style={styles.propertyImage} contentFit="cover" />
      <View style={styles.propertyBody}>
        <Text style={styles.propertyTitle} numberOfLines={1}>{listing.building_name}</Text>
        <Text style={styles.propertyMeta}>{listing.city}, {listing.state}</Text>
        <Text style={styles.propertyPrice}>{formatPricePerMonth(listing.price_per_month)}</Text>
        <Text style={styles.propertyDate}>{formatAvailability(listing.available_from, listing.available_until)}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
    </TouchableOpacity>
  );
}

export default function RoommateDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, isGuest } = useAuthStore();
  const { isRoommateSaved, toggleSaveRoommate } = useRoommatesStore();
  const [preferences, setPreferences] = useState<HousingPreferences | null>(
    user?.preferences ?? (isGuest ? DEMO_HOUSING_PREFERENCES : null),
  );

  const candidate = MOCK_ROOMMATES.find((item) => item.id === id);
  const saved = candidate ? isRoommateSaved(candidate.id) : false;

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
        console.error('Roommate detail preferences fetch error:', e);
      }
    }

    loadPreferences();

    return () => {
      cancelled = true;
    };
  }, [isGuest, user?.id, user?.preferences]);

  const activePreferences = preferences ?? user?.preferences ?? (isGuest ? DEMO_HOUSING_PREFERENCES : null);
  const compatibility = candidate
    ? scoreRoommateCompatibility(activePreferences, candidate)
    : { score: 0, reasons: [] };
  const bookmarkedListings = useMemo(
    () =>
      MOCK_LISTINGS.filter((listing) =>
        candidate?.bookmarked_listing_ids?.includes(listing.id),
      ),
    [candidate],
  );

  if (!candidate) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.notFound}>
          <Ionicons name="people-outline" size={52} color={Colors.textTertiary} />
          <Text style={styles.notFoundTitle}>Roommate not found</Text>
          <Button label="Back to Roommates" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const socials = getSocials(candidate);
  const reasons =
    compatibility.reasons.length > 0
      ? compatibility.reasons
      : ['Shared housing preferences available'];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>

          <View style={styles.heroTop}>
            <Avatar uri={candidate.avatar_url} name={candidate.name} size={84} />
            <View style={styles.scorePill}>
              <Text style={styles.scoreValue}>{compatibility.score}%</Text>
              <Text style={styles.scoreLabel}>match</Text>
            </View>
          </View>

          <Text style={styles.name}>{candidate.name}</Text>
          {candidate.university ? <Text style={styles.university}>{candidate.university}</Text> : null}
          {candidate.major ? <Text style={styles.major}>{candidate.major}</Text> : null}

          <View style={styles.reasonChips}>
            {reasons.slice(0, 3).map((reason) => (
              <View key={reason} style={styles.reasonChip}>
                <Ionicons name="checkmark-circle" size={14} color={Colors.white} />
                <Text style={styles.reasonChipText}>{reason}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            label="Message"
            icon="chatbubble-outline"
            onPress={() => router.push('/messages')}
            style={styles.actionButton}
          />
          <Button
            label={saved ? 'Saved' : 'Save'}
            icon={saved ? 'bookmark' : 'bookmark-outline'}
            variant="secondary"
            onPress={() => {
              if (isGuest || !user) {
                router.push('/(auth)/login');
                return;
              }
              toggleSaveRoommate(candidate.id);
            }}
            style={styles.actionButton}
          />
        </View>

        {candidate.bio ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.bio}>{candidate.bio}</Text>
          </View>
        ) : null}

        {socials.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Socials</Text>
            <View style={styles.socialRow}>
              {socials.map((social) => (
                <TouchableOpacity
                  key={social.key}
                  style={styles.socialButton}
                  activeOpacity={0.85}
                  onPress={() => Linking.openURL(social.url)}
                >
                  <Ionicons
                    name={social.icon as React.ComponentProps<typeof Ionicons>['name']}
                    size={18}
                    color={Colors.primary}
                  />
                  <Text style={styles.socialText}>{social.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Preferences</Text>
            <Badge label="Full list" variant="neutral" />
          </View>
          <View style={styles.preferenceList}>
            {getPreferenceRows(candidate.preferences).map((item) => (
              <View key={item.label} style={styles.preferenceRow}>
                <View style={styles.preferenceIcon}>
                  <Ionicons
                    name={item.icon as React.ComponentProps<typeof Ionicons>['name']}
                    size={17}
                    color={Colors.primary}
                  />
                </View>
                <View style={styles.preferenceCopy}>
                  <Text style={styles.preferenceLabel}>{item.label}</Text>
                  <Text style={styles.preferenceValue}>{item.value}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{candidate.name.split(' ')[0]}'s saved places</Text>
          <Text style={styles.sectionSubtitle}>
            Compare the homes this roommate already bookmarked.
          </Text>
          {bookmarkedListings.length > 0 ? (
            bookmarkedListings.map((listing) => (
              <PropertyCard key={listing.id} listing={listing} />
            ))
          ) : (
            <Text style={styles.emptyText}>No bookmarked properties yet.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: Spacing.xl },
  hero: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.subtle,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
  },
  scorePill: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    minWidth: 86,
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
  },
  scoreLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '700',
    marginTop: -2,
  },
  name: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.white,
    marginTop: Spacing.md,
  },
  university: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 15,
    marginTop: 3,
  },
  major: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 5,
  },
  reasonChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: Spacing.md,
  },
  reasonChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  reasonChipText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  section: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.lg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.sm,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  bio: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.subtle,
  },
  socialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: Colors.primaryFaint,
    borderRadius: Radius.full,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  socialText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  preferenceList: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...Shadows.card,
  },
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  preferenceIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.primaryFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preferenceCopy: { flex: 1 },
  preferenceLabel: {
    fontSize: 12,
    color: Colors.textTertiary,
    fontWeight: '700',
    marginBottom: 2,
  },
  preferenceValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
  },
  propertyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: 10,
    marginBottom: Spacing.sm,
    gap: 12,
    ...Shadows.subtle,
  },
  propertyImage: {
    width: 76,
    height: 76,
    borderRadius: Radius.md,
  },
  propertyBody: {
    flex: 1,
  },
  propertyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  propertyMeta: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  propertyPrice: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '800',
    marginTop: 5,
  },
  propertyDate: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  notFoundTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
});
