import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ListingCard from '../../components/listing/ListingCard';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import { Colors, Radius, Shadows, Spacing } from '../../lib/constants';
import { useAuthStore } from '../../store/authStore';
import { useListingsStore } from '../../store/listingsStore';
import { useRoommatesStore } from '../../store/roommatesStore';
import { MOCK_LISTINGS, MOCK_ROOMMATES } from '../../lib/mockData';
import type { RoommateCandidate } from '../../types';

type SavedCategory = 'listings' | 'roommates';

export default function SavedScreen() {
  const { isGuest } = useAuthStore();
  const { savedIds } = useListingsStore();
  const { savedRoommateIds } = useRoommatesStore();
  const [refreshing, setRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState<SavedCategory>('listings');

  // Derive saved listings from mock data based on locally-toggled savedIds
  const savedListings = MOCK_LISTINGS.filter((l) => savedIds.has(l.id));
  const savedRoommates = MOCK_ROOMMATES.filter((roommate) => savedRoommateIds.has(roommate.id));

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  if (isGuest) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Text style={styles.header}>Saved</Text>
        <GuestPrompt />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.header}>Saved</Text>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.categoryWrap}>
          <CategoryBubble
            title="Saved listings"
            subtitle="Homes and subleases you bookmarked"
            count={savedListings.length}
            icon="home-outline"
            active={activeCategory === 'listings'}
            onPress={() => setActiveCategory('listings')}
          />
          <CategoryBubble
            title="Saved roommates"
            subtitle="People you want to compare or message"
            count={savedRoommates.length}
            icon="people-outline"
            active={activeCategory === 'roommates'}
            onPress={() => setActiveCategory('roommates')}
          />
        </View>

        {activeCategory === 'listings' ? (
          <SavedListingsSection savedListings={savedListings} />
        ) : (
          <SavedRoommatesSection savedRoommates={savedRoommates} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function CategoryBubble({
  title,
  subtitle,
  count,
  icon,
  active,
  onPress,
}: {
  title: string;
  subtitle: string;
  count: number;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.categoryBubble, active && styles.categoryBubbleActive]}
      onPress={onPress}
      activeOpacity={0.86}
    >
      <View style={[styles.categoryIcon, active && styles.categoryIconActive]}>
        <Ionicons name={icon} size={21} color={active ? Colors.white : Colors.primary} />
      </View>
      <View style={styles.categoryCopy}>
        <Text style={[styles.categoryTitle, active && styles.categoryTitleActive]}>{title}</Text>
        <Text style={[styles.categorySubtitle, active && styles.categorySubtitleActive]}>
          {subtitle}
        </Text>
      </View>
      <View style={[styles.countPill, active && styles.countPillActive]}>
        <Text style={[styles.countPillText, active && styles.countPillTextActive]}>{count}</Text>
      </View>
    </TouchableOpacity>
  );
}

function SavedListingsSection({ savedListings }: { savedListings: typeof MOCK_LISTINGS }) {
  if (savedListings.length === 0) {
    return (
      <SavedEmptyState
        icon="home-outline"
        title="No saved listings yet"
        subtitle="Tap the bookmark icon on any listing to save it for later."
        buttonLabel="Browse listings"
        onPress={() => router.push('/')}
      />
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.countText}>
        {savedListings.length} saved listing{savedListings.length !== 1 ? 's' : ''}
      </Text>
      {savedListings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </View>
  );
}

function SavedRoommatesSection({ savedRoommates }: { savedRoommates: RoommateCandidate[] }) {
  if (savedRoommates.length === 0) {
    return (
      <SavedEmptyState
        icon="people-outline"
        title="No saved roommates yet"
        subtitle="Open a roommate profile and tap Save to keep them here."
        buttonLabel="Find roommates"
        onPress={() => router.push('/roommates')}
      />
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.countText}>
        {savedRoommates.length} saved roommate{savedRoommates.length !== 1 ? 's' : ''}
      </Text>
      {savedRoommates.map((roommate) => (
        <SavedRoommateCard key={roommate.id} roommate={roommate} />
      ))}
    </View>
  );
}

function SavedRoommateCard({ roommate }: { roommate: RoommateCandidate }) {
  return (
    <TouchableOpacity
      style={styles.roommateCard}
      activeOpacity={0.88}
      onPress={() => router.push(`/roommates/${roommate.id}` as never)}
    >
      <Avatar uri={roommate.avatar_url} name={roommate.name} size={54} />
      <View style={styles.roommateCopy}>
        <View style={styles.roommateTitleRow}>
          <Text style={styles.roommateName}>{roommate.name}</Text>
          <Badge label="Saved" variant="success" />
        </View>
        {roommate.university ? (
          <Text style={styles.roommateMeta}>{roommate.university}</Text>
        ) : null}
        {roommate.major ? (
          <Text style={styles.roommateMajor}>{roommate.major}</Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={19} color={Colors.textTertiary} />
    </TouchableOpacity>
  );
}

function SavedEmptyState({
  icon,
  title,
  subtitle,
  buttonLabel,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  buttonLabel: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={36} color={Colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
      <TouchableOpacity
        style={styles.browseBtn}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text style={styles.browseBtnText}>{buttonLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

function GuestPrompt() {
  return (
    <View style={styles.guestWrap}>
      <View style={styles.emptyIcon}>
        <Ionicons name="bookmark-outline" size={36} color={Colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>Save your favorites</Text>
      <Text style={styles.emptySubtitle}>
        Sign in to bookmark listings and come back to them anytime.
      </Text>
      <TouchableOpacity
        style={styles.browseBtn}
        onPress={() => router.push('/(auth)/login')}
        activeOpacity={0.8}
      >
        <Text style={styles.browseBtnText}>Sign in</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => router.push('/(auth)/signup')}
        activeOpacity={0.7}
        style={{ marginTop: 8 }}
      >
        <Text style={styles.signUpLink}>Create an account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  categoryWrap: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.md,
    marginTop: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  categoryBubble: {
    minHeight: 90,
    borderRadius: Radius.xl,
    backgroundColor: Colors.white,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  categoryBubbleActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryFaint,
  },
  categoryIconActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  categoryCopy: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.text,
  },
  categoryTitleActive: {
    color: Colors.white,
  },
  categorySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },
  categorySubtitleActive: {
    color: 'rgba(255,255,255,0.82)',
  },
  countPill: {
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  countPillActive: {
    backgroundColor: Colors.white,
  },
  countPillText: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.text,
  },
  countPillTextActive: {
    color: Colors.primary,
  },
  section: {
    paddingBottom: Spacing.md,
  },
  countText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primaryFaint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  emptySubtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  browseBtn: {
    marginTop: Spacing.xs,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: Colors.primary,
  },
  browseBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.white,
  },
  guestWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  signUpLink: {
    color: Colors.primary,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  roommateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    gap: 12,
    ...Shadows.card,
  },
  roommateCopy: {
    flex: 1,
  },
  roommateTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  roommateName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  roommateMeta: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  roommateMajor: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '700',
    marginTop: 3,
  },
});
