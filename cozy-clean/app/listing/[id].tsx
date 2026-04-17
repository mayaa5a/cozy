import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Linking,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Avatar from '../../components/ui/Avatar';
import Divider from '../../components/ui/Divider';
import {
  Colors,
  Spacing,
  Radius,
  Shadows,
  AMENITY_META,
  FLOOR_PLAN_LABELS,
  ROOMMATE_GENDER_LABELS,
} from '../../lib/constants';
import {
  formatPricePerMonth,
  formatShortDate,
  formatFullDate,
  formatRelativeTime,
} from '../../lib/utils';
import { MOCK_LISTINGS } from '../../lib/mockData';
import { useAuthStore } from '../../store/authStore';
import { useListingsStore } from '../../store/listingsStore';

const { width } = Dimensions.get('window');
const IMAGE_HEIGHT = 320;

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { user, isGuest } = useAuthStore();
  const { isSaved, toggleSave } = useListingsStore();

  const [currentImage, setCurrentImage] = useState(0);
  const [descExpanded, setDescExpanded] = useState(false);

  // Find listing — mock data first, will extend to Supabase later
  const listing = MOCK_LISTINGS.find((l) => l.id === id);

  if (!listing) {
    return (
      <SafeAreaView style={styles.notFound} edges={['top', 'bottom']}>
        <Ionicons name="home-outline" size={52} color={Colors.textTertiary} />
        <Text style={styles.notFoundText}>Listing not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const saved = isSaved(listing.id);

  const handleBookmark = async () => {
    if (isGuest || !user) {
      Alert.alert('Sign in required', 'Create an account to save listings.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign in', onPress: () => router.push('/(auth)/login') },
      ]);
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleSave(user.id, listing.id);
  };

  const handleMessage = () => {
    if (isGuest || !user) {
      Alert.alert('Sign in required', 'Create an account to message leasers.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign in', onPress: () => router.push('/(auth)/login') },
      ]);
      return;
    }
    // Will wire to real conversation in Phase 4
    Alert.alert('Coming soon', 'Messaging will be available in the next update!');
  };

  const openMaps = () => {
    const address = encodeURIComponent(
      `${listing.address}, ${listing.city}, ${listing.state} ${listing.zip}`,
    );
    Linking.openURL(`maps://0,0?q=${address}`);
  };

  return (
    <View style={styles.container}>
      {/* ── Scrollable content ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        showsVerticalScrollIndicator={false}
        bounces
      >
        {/* Image carousel */}
        <View style={styles.imageContainer}>
          <FlatList
            data={listing.images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, i) => String(i)}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item }}
                style={{ width, height: IMAGE_HEIGHT }}
                contentFit="cover"
              />
            )}
            onScroll={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / width);
              setCurrentImage(idx);
            }}
            scrollEventThrottle={16}
          />
          {/* Page indicator */}
          {listing.images.length > 1 && (
            <View style={styles.pageIndicator}>
              <Text style={styles.pageIndicatorText}>
                {currentImage + 1} / {listing.images.length}
              </Text>
            </View>
          )}
        </View>

        {/* ── Section 1: Header info ── */}
        <View style={styles.section}>
          <Text style={styles.buildingName}>{listing.building_name}</Text>
          <Text style={styles.unitInfo}>
            {FLOOR_PLAN_LABELS[listing.floor_plan]}
            {listing.floor_number ? ` · Floor ${listing.floor_number}` : ''}
            {listing.unit_number ? ` · Unit ${listing.unit_number}` : ''}
          </Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPricePerMonth(listing.price_per_month)}</Text>
            <Text style={styles.availability}>
              {formatShortDate(listing.available_from)} – {formatShortDate(listing.available_until)}
            </Text>
          </View>
        </View>

        <Divider vertical={0} />

        {/* ── Section 2: About this place ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About this place</Text>
          <Text
            style={styles.description}
            numberOfLines={descExpanded ? undefined : 4}
          >
            {listing.description}
          </Text>
          <TouchableOpacity
            onPress={() => setDescExpanded((v) => !v)}
            style={styles.showMoreBtn}
          >
            <Text style={styles.showMoreText}>
              {descExpanded ? 'Show less' : 'Show more'}
            </Text>
            <Ionicons
              name={descExpanded ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={Colors.text}
            />
          </TouchableOpacity>
        </View>

        <Divider vertical={0} />

        {/* ── Section 3: Unit amenities ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What this place offers</Text>
          <View style={styles.amenityGrid}>
            {listing.housing_amenities.map((key) => {
              const meta = AMENITY_META[key];
              if (!meta) return null;
              return (
                <View key={key} style={styles.amenityRow}>
                  <Ionicons
                    name={meta.icon as React.ComponentProps<typeof Ionicons>['name']}
                    size={20}
                    color={Colors.text}
                  />
                  <Text style={styles.amenityText}>{meta.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <Divider vertical={0} />

        {/* ── Section 4: About the complex ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About {listing.complex_name}</Text>
          {listing.complex_description ? (
            <Text style={styles.description}>{listing.complex_description}</Text>
          ) : null}

          {listing.complex_amenities.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.complexAmenityScroll}
              contentContainerStyle={{ gap: 10 }}
            >
              {listing.complex_amenities.map((key) => {
                const meta = AMENITY_META[key];
                if (!meta) return null;
                return (
                  <View key={key} style={styles.complexAmenityChip}>
                    <Ionicons
                      name={meta.icon as React.ComponentProps<typeof Ionicons>['name']}
                      size={16}
                      color={Colors.primary}
                    />
                    <Text style={styles.complexAmenityText}>{meta.label}</Text>
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>

        <Divider vertical={0} />

        {/* ── Section 5: Roommates ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your future roommates</Text>
          <View style={styles.roommateStats}>
            <View style={styles.roommateStat}>
              <Ionicons name="people-outline" size={24} color={Colors.primary} />
              <Text style={styles.roommateStatValue}>
                {listing.current_roommates === 0 ? 'Solo' : `${listing.current_roommates} roommate${listing.current_roommates > 1 ? 's' : ''}`}
              </Text>
              <Text style={styles.roommateStatLabel}>Current</Text>
            </View>
            <View style={styles.roommateStatDivider} />
            <View style={styles.roommateStat}>
              <Ionicons name="person-outline" size={24} color={Colors.primary} />
              <Text style={styles.roommateStatValue}>
                {ROOMMATE_GENDER_LABELS[listing.roommate_gender]}
              </Text>
              <Text style={styles.roommateStatLabel}>Gender</Text>
            </View>
            <View style={styles.roommateStatDivider} />
            <View style={styles.roommateStat}>
              <Ionicons name="home-outline" size={24} color={Colors.primary} />
              <Text style={styles.roommateStatValue}>{listing.roommate_count}</Text>
              <Text style={styles.roommateStatLabel}>Total occupants</Text>
            </View>
          </View>
          {listing.roommate_description ? (
            <Text style={[styles.description, { marginTop: Spacing.md }]}>
              {listing.roommate_description}
            </Text>
          ) : null}
        </View>

        <Divider vertical={0} />

        {/* ── Section 6: Location ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Where you'll be</Text>
          <Text style={styles.addressText}>
            {listing.address}, {listing.city}, {listing.state} {listing.zip}
          </Text>

          {/* Map placeholder — taps into Apple Maps */}
          <TouchableOpacity style={styles.mapPlaceholder} onPress={openMaps} activeOpacity={0.85}>
            <View style={styles.mapContent}>
              <Ionicons name="map-outline" size={32} color={Colors.primary} />
              <Text style={styles.mapLabel}>
                {listing.city}, {listing.state}
              </Text>
              <Text style={styles.mapSublabel}>Tap to open in Maps</Text>
            </View>
          </TouchableOpacity>
        </View>

        <Divider vertical={0} />

        {/* ── Section 7: About the lister ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About the lister</Text>
          <View style={styles.listerRow}>
            <Avatar uri={listing.leaser.avatar_url} name={listing.leaser.name} size={56} />
            <View style={styles.listerInfo}>
              <Text style={styles.listerName}>{listing.leaser.name}</Text>
              <Text style={styles.listerMeta}>
                Member since {new Date(listing.leaser.created_at).getFullYear()}
                {listing.leaser.university ? ` · ${listing.leaser.university}` : ''}
              </Text>
            </View>
          </View>
          {listing.leaser.bio ? (
            <Text style={[styles.description, { marginTop: Spacing.md }]}>
              {listing.leaser.bio}
            </Text>
          ) : null}
        </View>
      </ScrollView>

      {/* ── Overlay buttons (on top of image) ── */}
      <SafeAreaView style={styles.overlayButtons} edges={['top']} pointerEvents="box-none">
        <View style={styles.overlayRow}>
          <TouchableOpacity style={styles.overlayBtn} onPress={() => router.back()}>
            <Ionicons name="close" size={20} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.overlayRight}>
            <TouchableOpacity style={styles.overlayBtn} onPress={handleBookmark}>
              <Ionicons
                name={saved ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color={saved ? Colors.primary : Colors.text}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.overlayBtn} onPress={handleMessage}>
              <Ionicons name="chatbubble-outline" size={20} color={Colors.text} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      {/* ── Sticky bottom bar ── */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.bottomBarContent}>
          <View>
            <Text style={styles.bottomPrice}>
              {formatPricePerMonth(listing.price_per_month)}
            </Text>
            <Text style={styles.bottomAvail}>
              Available {formatShortDate(listing.available_from)}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.messageBtn}
            onPress={handleMessage}
            activeOpacity={0.85}
          >
            <Text style={styles.messageBtnText}>Message lister</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  scroll: { flex: 1 },

  // Not found
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
  },
  notFoundText: { fontSize: 18, fontWeight: '600', color: Colors.text },
  backLink: { color: Colors.primary, fontSize: 15, textDecorationLine: 'underline' },

  // Images
  imageContainer: { position: 'relative', height: IMAGE_HEIGHT },
  pageIndicator: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  pageIndicatorText: { color: Colors.white, fontSize: 12, fontWeight: '600' },

  // Overlay buttons
  overlayButtons: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  overlayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
  },
  overlayRight: { flexDirection: 'row', gap: 10 },
  overlayBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },

  // Sections
  section: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.md,
  },

  // Header info
  buildingName: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 6,
  },
  unitInfo: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
  },
  availability: {
    fontSize: 14,
    color: Colors.textSecondary,
  },

  // Description
  description: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 23,
  },
  showMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.sm,
  },
  showMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    textDecorationLine: 'underline',
  },

  // Amenities
  amenityGrid: {
    gap: Spacing.md,
  },
  amenityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  amenityText: {
    fontSize: 15,
    color: Colors.text,
  },

  // Complex amenities
  complexAmenityScroll: {
    marginTop: Spacing.md,
  },
  complexAmenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primaryFaint,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
  },
  complexAmenityText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '500',
  },

  // Roommates
  roommateStats: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  roommateStat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  roommateStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.border,
  },
  roommateStatValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
  },
  roommateStatLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },

  // Map
  addressText: {
    fontSize: 15,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  mapPlaceholder: {
    height: 180,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  mapContent: {
    alignItems: 'center',
    gap: 6,
  },
  mapLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  mapSublabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },

  // Lister
  listerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  listerInfo: { flex: 1 },
  listerName: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  listerMeta: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },

  // Bottom bar
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 14,
    paddingHorizontal: Spacing.lg,
    ...Shadows.strong,
  },
  bottomBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  bottomAvail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  messageBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: Radius.full,
  },
  messageBtnText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
});
