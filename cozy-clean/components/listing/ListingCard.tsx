import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import type { Listing } from '../../types';
import { Colors, Radius, Shadows, Spacing, AMENITY_META, FLOOR_PLAN_LABELS } from '../../lib/constants';
import { formatPricePerMonth, formatShortDate } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';
import { useListingsStore } from '../../store/listingsStore';

interface ListingCardProps {
  listing: Listing;
  recommendationLabel?: string;
}

const TOP_AMENITIES_LIMIT = 4;

export default function ListingCard({ listing, recommendationLabel }: ListingCardProps) {
  const { user, isGuest } = useAuthStore();
  const { isSaved, toggleSave } = useListingsStore();
  const saved = isSaved(listing.id);

  const handleBookmark = async () => {
    if (isGuest || !user) {
      router.push('/(auth)/login');
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleSave(user.id, listing.id);
  };

  const topAmenities = [
    ...listing.housing_amenities,
    ...listing.complex_amenities,
  ].slice(0, TOP_AMENITIES_LIMIT);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.95}
      onPress={() => router.push(`/listing/${listing.id}`)}
    >
      {/* Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: listing.images[0] }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />

        {/* Bookmark button */}
        <TouchableOpacity
          style={styles.bookmarkBtn}
          onPress={handleBookmark}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={saved ? Colors.primary : Colors.text}
          />
        </TouchableOpacity>

        {/* Floor plan badge */}
        <View style={styles.planBadge}>
          <Text style={styles.planBadgeText}>
            {FLOOR_PLAN_LABELS[listing.floor_plan]}
          </Text>
        </View>

        {recommendationLabel ? (
          <View style={styles.matchBadge}>
            <Ionicons name="sparkles-outline" size={12} color={Colors.primary} />
            <Text style={styles.matchBadgeText}>{recommendationLabel}</Text>
          </View>
        ) : null}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Price + Location row */}
        <View style={styles.row}>
          <Text style={styles.price}>{formatPricePerMonth(listing.price_per_month)}</Text>
          <Text style={styles.location}>{listing.city}, {listing.state}</Text>
        </View>

        {/* Building name */}
        <Text style={styles.buildingName} numberOfLines={1}>
          {listing.building_name}
        </Text>

        {/* Availability */}
        <Text style={styles.availability}>
          Available {formatShortDate(listing.available_from)} – {formatShortDate(listing.available_until)}
        </Text>

        {/* Amenity icons */}
        {topAmenities.length > 0 && (
          <View style={styles.amenityRow}>
            {topAmenities.map((key) => {
              const meta = AMENITY_META[key];
              if (!meta) return null;
              return (
                <View key={key} style={styles.amenityItem}>
                  <Ionicons
                    name={meta.icon as React.ComponentProps<typeof Ionicons>['name']}
                    size={13}
                    color={Colors.textSecondary}
                  />
                  <Text style={styles.amenityLabel}>{meta.label}</Text>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadows.card,
  },
  imageContainer: {
    position: 'relative',
    height: 210,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  bookmarkBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.subtle,
  },
  planBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  planBadgeText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  matchBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    ...Shadows.subtle,
  },
  matchBadgeText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  content: {
    padding: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  location: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  buildingName: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  availability: {
    fontSize: 13,
    color: Colors.textTertiary,
    marginBottom: 10,
  },
  amenityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  amenityLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
