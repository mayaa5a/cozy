// ─── Colors ─────────────────────────────────────────────────────────────────
export const Colors = {
  primary: '#FF5A5F',
  primaryDark: '#E0484D',
  primaryLight: '#FF8589',
  primaryFaint: '#FFF0F0',

  background: '#FFFFFF',
  surface: '#F7F7F7',
  border: '#EBEBEB',

  text: '#222222',
  textSecondary: '#717171',
  textTertiary: '#B0B0B0',

  success: '#008A05',
  successFaint: '#E8F5E9',
  warning: '#FFB400',
  warningFaint: '#FFF8E1',
  error: '#C13515',
  errorFaint: '#FDECEA',

  overlay: 'rgba(0,0,0,0.5)',
  overlayLight: 'rgba(0,0,0,0.25)',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

// ─── Spacing ─────────────────────────────────────────────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

// ─── Border Radius ───────────────────────────────────────────────────────────
export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  full: 999,
} as const;

// ─── Typography ──────────────────────────────────────────────────────────────
export const Typography = {
  display: { fontSize: 34, fontWeight: '700' as const, color: Colors.text },
  h1: { fontSize: 28, fontWeight: '700' as const, color: Colors.text },
  h2: { fontSize: 22, fontWeight: '600' as const, color: Colors.text },
  h3: { fontSize: 18, fontWeight: '600' as const, color: Colors.text },
  body: { fontSize: 16, fontWeight: '400' as const, color: Colors.text, lineHeight: 24 },
  bodySmall: { fontSize: 14, fontWeight: '400' as const, color: Colors.text, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400' as const, color: Colors.textSecondary },
  label: { fontSize: 13, fontWeight: '500' as const, letterSpacing: 0.5, color: Colors.text },
} as const;

// ─── Shadows (iOS) ───────────────────────────────────────────────────────────
export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  subtle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  strong: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;

// ─── Amenity metadata ────────────────────────────────────────────────────────
import type { AmenityKey } from '../types';

export const AMENITY_META: Record<AmenityKey, { icon: string; label: string }> = {
  wifi: { icon: 'wifi', label: 'WiFi' },
  ac: { icon: 'thermometer-outline', label: 'A/C' },
  heating: { icon: 'flame-outline', label: 'Heating' },
  parking: { icon: 'car-outline', label: 'Parking' },
  laundry_in_unit: { icon: 'shirt-outline', label: 'Laundry (unit)' },
  laundry_in_building: { icon: 'shirt-outline', label: 'Laundry' },
  dishwasher: { icon: 'water-outline', label: 'Dishwasher' },
  gym: { icon: 'barbell-outline', label: 'Gym' },
  pool: { icon: 'water-outline', label: 'Pool' },
  doorman: { icon: 'person-outline', label: 'Doorman' },
  elevator: { icon: 'arrow-up-outline', label: 'Elevator' },
  rooftop: { icon: 'sunny-outline', label: 'Rooftop' },
  pets_allowed: { icon: 'paw-outline', label: 'Pets OK' },
  furnished: { icon: 'bed-outline', label: 'Furnished' },
  balcony: { icon: 'business-outline', label: 'Balcony' },
  storage: { icon: 'archive-outline', label: 'Storage' },
};

// ─── Floor plan labels ───────────────────────────────────────────────────────
import type { FloorPlan } from '../types';

export const FLOOR_PLAN_LABELS: Record<FloorPlan, string> = {
  studio: 'Studio',
  '1bd': '1 Bed',
  '2bd': '2 Bed',
  '3bd': '3 Bed',
  '4bd+': '4+ Bed',
};

// ─── Roommate gender labels ──────────────────────────────────────────────────
import type { RoommateGender } from '../types';

export const ROOMMATE_GENDER_LABELS: Record<RoommateGender, string> = {
  all_male: 'Male only',
  all_female: 'Female only',
  mixed: 'Mixed gender',
  none: 'No roommates',
};

// ─── Tab bar ─────────────────────────────────────────────────────────────────
export const TAB_BAR_HEIGHT = 83;
