import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import ListingCard from '../../components/listing/ListingCard';
import Avatar from '../../components/ui/Avatar';
import Tag from '../../components/ui/Tag';
import { Colors, Spacing, Radius, Shadows, AMENITY_META, FLOOR_PLAN_LABELS } from '../../lib/constants';
import { useAuthStore } from '../../store/authStore';
import { useListingsStore } from '../../store/listingsStore';
import { DEMO_HOUSING_PREFERENCES, MOCK_LISTINGS } from '../../lib/mockData';
import { getHousingPreferences } from '../../lib/supabase';
import {
  rankListingsByRecommendation,
  scoreListingRecommendation,
} from '../../lib/recommendations';
import type { Listing, FloorPlan, AmenityKey, HousingPreferences } from '../../types';

const FLOOR_PLANS: FloorPlan[] = ['studio', '1bd', '2bd', '3bd', '4bd+'];
const FILTER_AMENITIES: AmenityKey[] = [
  'wifi', 'ac', 'parking', 'gym', 'pool', 'furnished', 'pets_allowed', 'laundry_in_unit',
];

export default function BrowseScreen() {
  const { user, isGuest } = useAuthStore();
  const { filters, setFilters, clearFilters } = useListingsStore();

  const [query, setQuery] = useState('');
  const [listings, setListings] = useState<Listing[]>(MOCK_LISTINGS);
  const [filtered, setFiltered] = useState<Listing[]>(MOCK_LISTINGS);
  const [preferences, setPreferences] = useState<HousingPreferences | null>(
    user?.preferences ?? null,
  );
  const [refreshing, setRefreshing] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);

  // Filter state (local, applied on "Show results")
  const [tempFloorPlan, setTempFloorPlan] = useState<FloorPlan | null>(null);
  const [tempPriceMax, setTempPriceMax] = useState<number | null>(null);
  const [tempAmenities, setTempAmenities] = useState<AmenityKey[]>([]);

  const PRICE_OPTIONS = [1000, 1500, 2000, 2500, 3000, 5000];
  const activePreferences = preferences ?? user?.preferences ?? (isGuest ? DEMO_HOUSING_PREFERENCES : null);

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
        console.error('Housing preferences fetch error:', e);
      }
    }

    loadPreferences();

    return () => {
      cancelled = true;
    };
  }, [isGuest, user?.id, user?.preferences]);

  // Apply search + filters
  useEffect(() => {
    let results = listings;

    if (query.trim()) {
      const q = query.toLowerCase();
      results = results.filter(
        (l) =>
          l.building_name.toLowerCase().includes(q) ||
          l.city.toLowerCase().includes(q) ||
          l.title.toLowerCase().includes(q) ||
          l.address.toLowerCase().includes(q) ||
          l.state.toLowerCase().includes(q),
      );
    }

    if (filters.floorPlan) {
      results = results.filter((l) => l.floor_plan === filters.floorPlan);
    }
    if (filters.priceMax !== null) {
      results = results.filter((l) => l.price_per_month <= filters.priceMax!);
    }
    if (filters.amenities.length > 0) {
      results = results.filter((l) =>
        filters.amenities.every(
          (a) => l.housing_amenities.includes(a) || l.complex_amenities.includes(a),
        ),
      );
    }

    setFiltered(rankListingsByRecommendation(activePreferences, results));
  }, [query, listings, filters, activePreferences]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setListings(MOCK_LISTINGS);
      setRefreshing(false);
    }, 800);
  }, []);

  const openFilter = () => {
    setTempFloorPlan(filters.floorPlan);
    setTempPriceMax(filters.priceMax);
    setTempAmenities(filters.amenities);
    setFilterVisible(true);
  };

  const applyFilters = () => {
    setFilters({
      floorPlan: tempFloorPlan,
      priceMax: tempPriceMax,
      amenities: tempAmenities,
    });
    setFilterVisible(false);
  };

  const toggleTempAmenity = (key: AmenityKey) => {
    setTempAmenities((prev) =>
      prev.includes(key) ? prev.filter((a) => a !== key) : [...prev, key],
    );
  };

  const hasActiveFilters =
    filters.floorPlan !== null ||
    filters.priceMax !== null ||
    filters.amenities.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.logo}>cozy</Text>
        <TouchableOpacity onPress={() => router.push('/profile')}>
          <Avatar
            uri={user?.avatar_url}
            name={user?.name ?? 'Guest'}
            size={36}
          />
        </TouchableOpacity>
      </View>

      {/* ── Search + Filter ── */}
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by city or building..."
            placeholderTextColor={Colors.textTertiary}
            value={query}
            onChangeText={setQuery}
            clearButtonMode="while-editing"
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, hasActiveFilters && styles.filterBtnActive]}
          onPress={openFilter}
          activeOpacity={0.8}
        >
          <Ionicons
            name="options-outline"
            size={20}
            color={hasActiveFilters ? Colors.white : Colors.text}
          />
        </TouchableOpacity>
      </View>

      {/* ── Active filter chips ── */}
      {hasActiveFilters && (
        <View style={styles.activeFiltersRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: Spacing.md }}>
            {filters.floorPlan && (
              <View style={styles.filterChip}>
                <Text style={styles.filterChipText}>{FLOOR_PLAN_LABELS[filters.floorPlan]}</Text>
              </View>
            )}
            {filters.priceMax && (
              <View style={styles.filterChip}>
                <Text style={styles.filterChipText}>Under ${filters.priceMax.toLocaleString()}</Text>
              </View>
            )}
            {filters.amenities.map((a) => (
              <View key={a} style={styles.filterChip}>
                <Text style={styles.filterChipText}>{AMENITY_META[a]?.label}</Text>
              </View>
            ))}
            <TouchableOpacity style={styles.clearChip} onPress={clearFilters}>
              <Text style={styles.clearChipText}>Clear all</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {/* ── Results count ── */}
      <Text style={styles.resultCount}>
        {filtered.length} sublease{filtered.length !== 1 ? 's' : ''} available
      </Text>

      {/* ── Listings FlatList ── */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ListingCard
            listing={item}
            recommendationLabel={scoreListingRecommendation(activePreferences, item).label}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="home-outline" size={52} color={Colors.textTertiary} />
            <Text style={styles.emptyTitle}>No listings found</Text>
            <Text style={styles.emptySubtitle}>Try adjusting your search or filters</Text>
            {hasActiveFilters && (
              <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
                <Text style={styles.clearBtnText}>Clear filters</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {/* ── Filter Modal ── */}
      <Modal
        visible={filterVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setFilterVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer} edges={['top', 'bottom']}>
          {/* Modal header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setFilterVisible(false)}>
              <Ionicons name="close" size={24} color={Colors.text} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Filters</Text>
            <TouchableOpacity
              onPress={() => {
                setTempFloorPlan(null);
                setTempPriceMax(null);
                setTempAmenities([]);
              }}
            >
              <Text style={styles.modalClear}>Clear</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
            {/* Floor plan */}
            <Text style={styles.filterSection}>Floor plan</Text>
            <View style={styles.chipRow}>
              {FLOOR_PLANS.map((fp) => (
                <Tag
                  key={fp}
                  label={FLOOR_PLAN_LABELS[fp]}
                  selected={tempFloorPlan === fp}
                  onPress={() => setTempFloorPlan(tempFloorPlan === fp ? null : fp)}
                />
              ))}
            </View>

            {/* Max price */}
            <Text style={styles.filterSection}>Max price / month</Text>
            <View style={styles.chipRow}>
              {PRICE_OPTIONS.map((p) => (
                <Tag
                  key={p}
                  label={`$${p.toLocaleString()}`}
                  selected={tempPriceMax === p}
                  onPress={() => setTempPriceMax(tempPriceMax === p ? null : p)}
                />
              ))}
            </View>

            {/* Amenities */}
            <Text style={styles.filterSection}>Amenities</Text>
            <View style={styles.chipRow}>
              {FILTER_AMENITIES.map((key) => (
                <Tag
                  key={key}
                  label={AMENITY_META[key].label}
                  selected={tempAmenities.includes(key)}
                  onPress={() => toggleTempAmenity(key)}
                />
              ))}
            </View>

            <View style={{ height: 40 }} />
          </ScrollView>

          {/* Apply button */}
          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.applyBtn} onPress={applyFilters} activeOpacity={0.85}>
              <Text style={styles.applyBtnText}>
                Show {filtered.length} listing{filtered.length !== 1 ? 's' : ''}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  logo: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -1,
  },

  // Search
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    gap: 10,
    marginBottom: Spacing.sm,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    padding: 0,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: Radius.full,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.subtle,
  },
  filterBtnActive: {
    backgroundColor: Colors.text,
    borderColor: Colors.text,
  },

  // Active filters row
  activeFiltersRow: {
    marginBottom: Spacing.xs,
  },
  filterChip: {
    backgroundColor: Colors.primaryFaint,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  filterChipText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '500',
  },
  clearChip: {
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  clearChipText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },

  // Result count
  resultCount: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },

  // List
  listContent: {
    paddingTop: Spacing.xs,
    paddingBottom: 100,
  },

  // Empty state
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: Spacing.sm,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  clearBtn: {
    marginTop: Spacing.sm,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.text,
  },
  clearBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },

  // Filter modal
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.text,
  },
  modalClear: {
    fontSize: 15,
    color: Colors.textSecondary,
    textDecorationLine: 'underline',
  },
  modalScroll: {
    flex: 1,
    padding: Spacing.md,
  },
  filterSection: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
    marginTop: Spacing.lg,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  modalFooter: {
    padding: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  applyBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingVertical: 16,
    alignItems: 'center',
  },
  applyBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
