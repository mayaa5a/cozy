import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Tag from '../../components/ui/Tag';
import {
  Colors,
  Spacing,
  Radius,
  Shadows,
  AMENITY_META,
  FLOOR_PLAN_LABELS,
} from '../../lib/constants';
import { useAuthStore } from '../../store/authStore';
import type { FloorPlan, AmenityKey, RoommateGender } from '../../types';

const FLOOR_PLANS: FloorPlan[] = ['studio', '1bd', '2bd', '3bd', '4bd+'];

const UNIT_AMENITIES: AmenityKey[] = [
  'wifi', 'ac', 'heating', 'parking', 'laundry_in_unit',
  'laundry_in_building', 'dishwasher', 'furnished', 'balcony', 'pets_allowed',
];

const COMPLEX_AMENITIES: AmenityKey[] = [
  'gym', 'pool', 'doorman', 'elevator', 'rooftop', 'storage',
];

const ROOMMATE_GENDERS: { label: string; value: RoommateGender }[] = [
  { label: 'None (solo)', value: 'none' },
  { label: 'Mixed', value: 'mixed' },
  { label: 'All female', value: 'all_female' },
  { label: 'All male', value: 'all_male' },
];

// ── Screen ────────────────────────────────────────────────────────────────────

export default function CreateListingScreen() {
  const { user } = useAuthStore();

  // Step 1 — Basic Info
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [floorPlan, setFloorPlan] = useState<FloorPlan | null>(null);
  const [unitNumber, setUnitNumber] = useState('');
  const [floorNumber, setFloorNumber] = useState('');

  // Step 2 — Pricing & Dates
  const [price, setPrice] = useState('');
  const [availableFrom, setAvailableFrom] = useState('');
  const [availableUntil, setAvailableUntil] = useState('');

  // Step 3 — Location
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');

  // Step 4 — Amenities
  const [housingAmenities, setHousingAmenities] = useState<AmenityKey[]>([]);
  const [complexAmenities, setComplexAmenities] = useState<AmenityKey[]>([]);

  // Step 5 — Roommates
  const [roommateCount, setRoommateCount] = useState('1');
  const [currentRoommates, setCurrentRoommates] = useState('0');
  const [roommateGender, setRoommateGender] = useState<RoommateGender>('none');
  const [roommateDescription, setRoommateDescription] = useState('');

  const [loading, setLoading] = useState(false);

  const toggleHousingAmenity = (key: AmenityKey) => {
    setHousingAmenities((prev) =>
      prev.includes(key) ? prev.filter((a) => a !== key) : [...prev, key],
    );
  };

  const toggleComplexAmenity = (key: AmenityKey) => {
    setComplexAmenities((prev) =>
      prev.includes(key) ? prev.filter((a) => a !== key) : [...prev, key],
    );
  };

  const isValid =
    title.trim() &&
    description.trim() &&
    buildingName.trim() &&
    floorPlan &&
    price.trim() &&
    availableFrom.trim() &&
    availableUntil.trim() &&
    address.trim() &&
    city.trim() &&
    state.trim();

  const handlePublish = async () => {
    if (!isValid) {
      Alert.alert('Missing fields', 'Please fill in all required fields before publishing.');
      return;
    }
    setLoading(true);
    try {
      // TODO: Insert into Supabase when tables are set up
      // For now, simulate a brief delay and show success
      await new Promise((r) => setTimeout(r, 800));
      Alert.alert(
        'Listing submitted!',
        "Your sublease has been submitted. It will appear live once the database is connected.",
        [{ text: 'OK', onPress: () => router.replace('/') }],
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Post a sublease</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >

          {/* ══ Section 1: Basic Info ══ */}
          <SectionHeader icon="information-circle-outline" title="Basic info" step="1" />

          <FormGroup>
            <LabeledInput label="Listing title *" value={title} onChangeText={setTitle}
              placeholder="e.g. Sunny Studio Near UT Austin" maxLength={80} />
            <Divider />
            <LabeledInput label="Description *" value={description} onChangeText={setDescription}
              placeholder="Describe the place, your situation, what you're looking for in a subletter…"
              multiline maxLength={600} />
            <Divider />
            <LabeledInput label="Building name *" value={buildingName} onChangeText={setBuildingName}
              placeholder="e.g. The Nook on Nueces" autoCapitalize="words" />
            <Divider />
            <View style={styles.rowPair}>
              <View style={{ flex: 1 }}>
                <LabeledInput label="Unit #" value={unitNumber} onChangeText={setUnitNumber}
                  placeholder="e.g. 412" />
              </View>
              <View style={styles.rowPairDivider} />
              <View style={{ flex: 1 }}>
                <LabeledInput label="Floor #" value={floorNumber} onChangeText={setFloorNumber}
                  placeholder="e.g. 4" keyboardType="numeric" />
              </View>
            </View>
          </FormGroup>

          <View style={styles.chipSection}>
            <Text style={styles.chipLabel}>Floor plan *</Text>
            <View style={styles.chipRow}>
              {FLOOR_PLANS.map((fp) => (
                <Tag
                  key={fp}
                  label={FLOOR_PLAN_LABELS[fp]}
                  selected={floorPlan === fp}
                  onPress={() => setFloorPlan(fp === floorPlan ? null : fp)}
                />
              ))}
            </View>
          </View>

          {/* ══ Section 2: Pricing & Dates ══ */}
          <SectionHeader icon="cash-outline" title="Pricing & availability" step="2" />

          <FormGroup>
            <LabeledInput label="Monthly rent (USD) *" value={price} onChangeText={setPrice}
              placeholder="e.g. 1250" keyboardType="numeric" />
            <Divider />
            <LabeledInput label="Available from *" value={availableFrom} onChangeText={setAvailableFrom}
              placeholder="YYYY-MM-DD e.g. 2025-05-15" />
            <Divider />
            <LabeledInput label="Available until *" value={availableUntil} onChangeText={setAvailableUntil}
              placeholder="YYYY-MM-DD e.g. 2025-08-15" />
          </FormGroup>

          {/* ══ Section 3: Location ══ */}
          <SectionHeader icon="location-outline" title="Location" step="3" />

          <FormGroup>
            <LabeledInput label="Street address *" value={address} onChangeText={setAddress}
              placeholder="e.g. 2601 Nueces St" autoCapitalize="words" />
            <Divider />
            <View style={styles.rowPair}>
              <View style={{ flex: 2 }}>
                <LabeledInput label="City *" value={city} onChangeText={setCity}
                  placeholder="e.g. Austin" autoCapitalize="words" />
              </View>
              <View style={styles.rowPairDivider} />
              <View style={{ flex: 1 }}>
                <LabeledInput label="State *" value={state} onChangeText={setState}
                  placeholder="TX" autoCapitalize="characters" maxLength={2} />
              </View>
              <View style={styles.rowPairDivider} />
              <View style={{ flex: 1 }}>
                <LabeledInput label="ZIP" value={zip} onChangeText={setZip}
                  placeholder="78705" keyboardType="numeric" maxLength={5} />
              </View>
            </View>
          </FormGroup>

          {/* ══ Section 4: Amenities ══ */}
          <SectionHeader icon="checkmark-circle-outline" title="Amenities" step="4" />

          <View style={styles.chipSection}>
            <Text style={styles.chipLabel}>Unit amenities</Text>
            <View style={styles.chipRow}>
              {UNIT_AMENITIES.map((key) => (
                <Tag
                  key={key}
                  label={AMENITY_META[key].label}
                  selected={housingAmenities.includes(key)}
                  onPress={() => toggleHousingAmenity(key)}
                />
              ))}
            </View>
          </View>

          <View style={[styles.chipSection, { marginTop: 0 }]}>
            <Text style={styles.chipLabel}>Building / complex amenities</Text>
            <View style={styles.chipRow}>
              {COMPLEX_AMENITIES.map((key) => (
                <Tag
                  key={key}
                  label={AMENITY_META[key].label}
                  selected={complexAmenities.includes(key)}
                  onPress={() => toggleComplexAmenity(key)}
                />
              ))}
            </View>
          </View>

          {/* ══ Section 5: Roommates ══ */}
          <SectionHeader icon="people-outline" title="Roommates" step="5" />

          <FormGroup>
            <View style={styles.rowPair}>
              <View style={{ flex: 1 }}>
                <LabeledInput label="Total occupants" value={roommateCount}
                  onChangeText={setRoommateCount} keyboardType="numeric" maxLength={1} />
              </View>
              <View style={styles.rowPairDivider} />
              <View style={{ flex: 1 }}>
                <LabeledInput label="Current roommates" value={currentRoommates}
                  onChangeText={setCurrentRoommates} keyboardType="numeric" maxLength={1} />
              </View>
            </View>
            <Divider />
            <LabeledInput label="Roommate description" value={roommateDescription}
              onChangeText={setRoommateDescription}
              placeholder="Describe current roommates, vibe, rules, etc."
              multiline maxLength={300} />
          </FormGroup>

          <View style={styles.chipSection}>
            <Text style={styles.chipLabel}>Gender preference</Text>
            <View style={styles.chipRow}>
              {ROOMMATE_GENDERS.map((g) => (
                <Tag
                  key={g.value}
                  label={g.label}
                  selected={roommateGender === g.value}
                  onPress={() => setRoommateGender(g.value)}
                />
              ))}
            </View>
          </View>

          {/* ══ Publish button ══ */}
          <View style={styles.publishSection}>
            <TouchableOpacity
              style={[styles.publishBtn, (!isValid || loading) && styles.publishBtnDisabled]}
              onPress={handlePublish}
              disabled={!isValid || loading}
              activeOpacity={0.85}
            >
              <Ionicons
                name={loading ? 'hourglass-outline' : 'checkmark-circle'}
                size={20}
                color={Colors.white}
              />
              <Text style={styles.publishBtnText}>
                {loading ? 'Publishing…' : 'Publish listing'}
              </Text>
            </TouchableOpacity>
            <Text style={styles.publishNote}>
              * Required fields. Your listing will be reviewed before going live.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionHeader({
  icon,
  title,
  step,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  step: string;
}) {
  return (
    <View style={sectionStyles.wrap}>
      <View style={sectionStyles.stepBadge}>
        <Text style={sectionStyles.stepText}>{step}</Text>
      </View>
      <Ionicons name={icon} size={18} color={Colors.primary} />
      <Text style={sectionStyles.title}>{title}</Text>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  stepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 12, fontWeight: '700', color: Colors.white },
  title: { fontSize: 16, fontWeight: '700', color: Colors.text },
});

function FormGroup({ children }: { children: React.ReactNode }) {
  return (
    <View style={[formStyles.card, { marginHorizontal: Spacing.md }]}>{children}</View>
  );
}

const formStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    ...Shadows.subtle,
    overflow: 'hidden',
  },
});

function LabeledInput({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  maxLength,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  maxLength?: number;
  keyboardType?: 'default' | 'numeric' | 'phone-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}) {
  return (
    <View style={inputStyles.wrap}>
      <Text style={inputStyles.label}>{label}</Text>
      <TextInput
        style={[inputStyles.input, multiline && inputStyles.inputMultiline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textTertiary}
        multiline={multiline}
        maxLength={maxLength}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={multiline}
      />
      {maxLength && multiline && value.length > maxLength * 0.7 && (
        <Text style={inputStyles.charCount}>
          {value.length}/{maxLength}
        </Text>
      )}
    </View>
  );
}

const inputStyles = StyleSheet.create({
  wrap: { paddingHorizontal: Spacing.md, paddingVertical: 14 },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  input: { fontSize: 15, color: Colors.text, padding: 0 },
  inputMultiline: { minHeight: 72, textAlignVertical: 'top', lineHeight: 22 },
  charCount: { fontSize: 11, color: Colors.textTertiary, textAlign: 'right', marginTop: 4 },
});

function Divider() {
  return <View style={{ height: 1, backgroundColor: Colors.border, marginLeft: Spacing.md }} />;
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.white,
  },
  closeBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 17, fontWeight: '600', color: Colors.text },

  scrollContent: { paddingBottom: 60 },

  rowPair: { flexDirection: 'row', alignItems: 'stretch' },
  rowPairDivider: { width: 1, backgroundColor: Colors.border },

  chipSection: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.subtle,
  },
  chipLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  publishSection: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  publishBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  publishBtnDisabled: { backgroundColor: Colors.border },
  publishBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  publishNote: {
    fontSize: 12,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 17,
  },
});
