import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../../components/ui/Button';
import Tag from '../../../components/ui/Tag';
import { Colors, Spacing, Typography, Radius, AMENITY_META } from '../../../lib/constants';
import { useAuthStore } from '../../../store/authStore';
import { supabase } from '../../../lib/supabase';
import type { AmenityKey } from '../../../types';

const { width } = Dimensions.get('window');
const TOTAL_STEPS = 5;

const UNIT_AMENITIES: AmenityKey[] = [
  'wifi', 'ac', 'heating', 'parking', 'laundry_in_unit',
  'dishwasher', 'furnished', 'balcony', 'pets_allowed',
];

const COMPLEX_AMENITIES: AmenityKey[] = [
  'gym', 'pool', 'doorman', 'elevator', 'rooftop', 'storage',
];

const DURATION_OPTIONS = [
  { label: '1 mo', value: 1 },
  { label: '2 mo', value: 2 },
  { label: '3 mo', value: 3 },
  { label: '4 mo', value: 4 },
  { label: '6 mo', value: 6 },
  { label: '6 mo+', value: 12 },
];

const GENDER_OPTIONS = [
  { label: 'Any', value: 'any' },
  { label: 'Female only', value: 'female' },
  { label: 'Male only', value: 'male' },
];

const ROOMMATE_OPTIONS = [
  { label: 'Just me', value: 'solo' },
  { label: '1 roommate', value: 'one' },
  { label: '2+ roommates', value: 'multiple' },
  { label: "Doesn't matter", value: 'any' },
];

export default function PreferencesScreen() {
  const { user } = useAuthStore();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  // Step state
  const [budgetMin, setBudgetMin] = useState(500);
  const [budgetMax, setBudgetMax] = useState(2000);
  const [duration, setDuration] = useState<number | null>(null);
  const [location, setLocation] = useState('');
  const [gender, setGender] = useState<string>('any');
  const [roommateCount, setRoommateCount] = useState<string>('any');
  const [amenities, setAmenities] = useState<AmenityKey[]>([]);

  const goToStep = (s: number) => {
    setStep(s);
    scrollRef.current?.scrollTo({ x: s * width, animated: true });
  };

  const toggleAmenity = (key: AmenityKey) => {
    setAmenities((prev) =>
      prev.includes(key) ? prev.filter((a) => a !== key) : [...prev, key],
    );
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      // Get user id from store, or fall back to fetching it from Supabase directly
      let userId = user?.id;
      if (!userId) {
        const { data } = await supabase.auth.getUser();
        userId = data.user?.id;
      }

      if (userId) {
        await supabase.from('housing_preferences').upsert({
          user_id: userId,
          budget_min: budgetMin,
          budget_max: budgetMax,
          duration_months: duration ?? 3,
          location_preference: location,
          gender_preference: gender,
          roommate_count_preference: roommateCount,
          amenity_preferences: amenities,
          updated_at: new Date().toISOString(),
        });
      }
    } catch (e) {
      console.error('Preferences save error:', e);
    } finally {
      setLoading(false);
      router.replace('/');
    }
  };

  const progress = (step + 1) / TOTAL_STEPS;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      {/* Step counter */}
      <View style={styles.stepRow}>
        {step > 0 && (
          <TouchableOpacity onPress={() => goToStep(step - 1)}>
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </TouchableOpacity>
        )}
        <Text style={styles.stepCount}>Step {step + 1} of {TOTAL_STEPS}</Text>
        {step > 0 && <View style={{ width: 22 }} />}
      </View>

      {/* Scrollable steps — horizontal pager */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
      >
        {/* ── Step 1: Budget ── */}
        <View style={styles.step}>
          <Text style={[Typography.h1, styles.stepTitle]}>What's your budget?</Text>
          <Text style={[Typography.body, styles.stepSubtitle]}>Per month</Text>

          <View style={styles.budgetDisplay}>
            <Text style={styles.budgetText}>
              ${budgetMin.toLocaleString()} – ${budgetMax.toLocaleString()}/mo
            </Text>
          </View>

          <Text style={styles.budgetHint}>
            Adjust your budget range using the fields below
          </Text>

          {/* Simple budget buttons since we don't have a slider dependency yet */}
          <View style={styles.budgetRow}>
            {[500, 800, 1000, 1200, 1500, 2000, 2500, 3000].map((val) => (
              <TouchableOpacity
                key={val}
                style={[
                  styles.budgetChip,
                  budgetMax === val && styles.budgetChipSelected,
                ]}
                onPress={() => { setBudgetMax(val); setBudgetMin(Math.min(budgetMin, val - 200)); }}
              >
                <Text style={[
                  styles.budgetChipText,
                  budgetMax === val && styles.budgetChipTextSelected,
                ]}>
                  ${val >= 1000 ? `${val / 1000}k` : val}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Step 2: Duration ── */}
        <View style={styles.step}>
          <Text style={[Typography.h1, styles.stepTitle]}>How long do you need it?</Text>
          <Text style={[Typography.body, styles.stepSubtitle]}>Sublease duration</Text>
          <View style={styles.chips}>
            {DURATION_OPTIONS.map((opt) => (
              <Tag
                key={opt.value}
                label={opt.label}
                selected={duration === opt.value}
                onPress={() => setDuration(opt.value)}
                style={styles.chip}
              />
            ))}
          </View>
        </View>

        {/* ── Step 3: Location ── */}
        <View style={styles.step}>
          <Text style={[Typography.h1, styles.stepTitle]}>Where are you looking?</Text>
          <Text style={[Typography.body, styles.stepSubtitle]}>City or neighborhood</Text>

          <View style={styles.locationInput}>
            <Ionicons name="location-outline" size={20} color={Colors.textSecondary} style={{ marginRight: 8 }} />
            <Text
              style={[styles.locationText, !location && { color: Colors.textTertiary }]}
            >
              {location || 'e.g. Austin, TX'}
            </Text>
          </View>

          {/* Quick city options */}
          <View style={styles.chips}>
            {['Austin, TX', 'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Boston, MA', 'Seattle, WA'].map((city) => (
              <Tag
                key={city}
                label={city}
                selected={location === city}
                onPress={() => setLocation(city)}
                style={styles.chip}
              />
            ))}
          </View>
        </View>

        {/* ── Step 4: Roommates ── */}
        <View style={styles.step}>
          <Text style={[Typography.h1, styles.stepTitle]}>Roommate preference?</Text>

          <Text style={styles.preferenceLabel}>Gender</Text>
          <View style={styles.chips}>
            {GENDER_OPTIONS.map((opt) => (
              <Tag
                key={opt.value}
                label={opt.label}
                selected={gender === opt.value}
                onPress={() => setGender(opt.value)}
                style={styles.chip}
              />
            ))}
          </View>

          <Text style={[styles.preferenceLabel, { marginTop: Spacing.lg }]}>
            How many roommates?
          </Text>
          <View style={styles.chips}>
            {ROOMMATE_OPTIONS.map((opt) => (
              <Tag
                key={opt.value}
                label={opt.label}
                selected={roommateCount === opt.value}
                onPress={() => setRoommateCount(opt.value)}
                style={styles.chip}
              />
            ))}
          </View>
        </View>

        {/* ── Step 5: Amenities ── */}
        <View style={styles.step}>
          <Text style={[Typography.h1, styles.stepTitle]}>Must-haves?</Text>
          <Text style={[Typography.body, styles.stepSubtitle]}>Select all that apply</Text>

          <Text style={styles.preferenceLabel}>Unit</Text>
          <View style={styles.amenityGrid}>
            {UNIT_AMENITIES.map((key) => {
              const meta = AMENITY_META[key];
              const sel = amenities.includes(key);
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.amenityTile, sel && styles.amenityTileSelected]}
                  onPress={() => toggleAmenity(key)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={meta.icon as React.ComponentProps<typeof Ionicons>['name']}
                    size={20}
                    color={sel ? Colors.white : Colors.textSecondary}
                  />
                  <Text style={[styles.amenityLabel, sel && styles.amenityLabelSelected]}>
                    {meta.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.preferenceLabel, { marginTop: Spacing.md }]}>Complex</Text>
          <View style={styles.amenityGrid}>
            {COMPLEX_AMENITIES.map((key) => {
              const meta = AMENITY_META[key];
              const sel = amenities.includes(key);
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.amenityTile, sel && styles.amenityTileSelected]}
                  onPress={() => toggleAmenity(key)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={meta.icon as React.ComponentProps<typeof Ionicons>['name']}
                    size={20}
                    color={sel ? Colors.white : Colors.textSecondary}
                  />
                  <Text style={[styles.amenityLabel, sel && styles.amenityLabelSelected]}>
                    {meta.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {step < TOTAL_STEPS - 1 ? (
          <Button
            label="Continue"
            variant="primary"
            fullWidth
            icon="arrow-forward"
            iconPosition="right"
            onPress={() => goToStep(step + 1)}
          />
        ) : (
          <Button
            label="Find my place"
            variant="primary"
            fullWidth
            loading={loading}
            icon="home"
            iconPosition="right"
            onPress={handleFinish}
          />
        )}
        {step === TOTAL_STEPS - 1 && (
          <Button
            label="Skip for now"
            variant="ghost"
            fullWidth
            onPress={() => router.replace('/')}
            style={{ marginTop: 8 }}
          />
        )}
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
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  stepCount: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  step: { width, paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm },
  stepTitle: { marginBottom: 8 },
  stepSubtitle: { color: Colors.textSecondary, marginBottom: Spacing.xl },
  budgetDisplay: {
    alignItems: 'center',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.primaryFaint,
    borderRadius: Radius.lg,
  },
  budgetText: { fontSize: 28, fontWeight: '700', color: Colors.primary },
  budgetHint: { fontSize: 14, color: Colors.textSecondary, marginBottom: Spacing.lg, textAlign: 'center' },
  budgetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  budgetChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  budgetChipSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  budgetChipText: { fontSize: 14, fontWeight: '500', color: Colors.text },
  budgetChipTextSelected: { color: Colors.white },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  chip: { marginBottom: 0 },
  preferenceLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  locationInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: Spacing.lg,
  },
  locationText: { fontSize: 16, color: Colors.text },
  amenityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  amenityTile: {
    width: (width - Spacing.lg * 2 - 20) / 3,
    paddingVertical: 14,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  amenityTileSelected: { backgroundColor: Colors.primary },
  amenityLabel: { fontSize: 11, fontWeight: '500', color: Colors.textSecondary, textAlign: 'center' },
  amenityLabelSelected: { color: Colors.white },
  footer: { padding: Spacing.lg },
});
