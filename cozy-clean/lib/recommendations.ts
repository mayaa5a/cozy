import type { HousingPreferences, Listing } from '../types';

export interface ListingRecommendationResult {
  score: number;
  label: string;
}

const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value));

const normalize = (value?: string | null) => (value ?? '').trim().toLowerCase();

const parseDate = (value?: string | null) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const monthsBetween = (from: Date, until: Date) => {
  const ms = until.getTime() - from.getTime();
  return Math.max(0, ms / (1000 * 60 * 60 * 24 * 30));
};

const scoreBudget = (preferences: HousingPreferences | null | undefined, listing: Listing) => {
  if (!preferences?.budget_min && !preferences?.budget_max) return 0;

  const min = preferences.budget_min ?? 0;
  const max = preferences.budget_max ?? Number.POSITIVE_INFINITY;
  const price = listing.price_per_month;

  if (price >= min && price <= max) return 30;

  const distance = price < min ? min - price : price - max;
  const tolerance = Math.max(250, (Number.isFinite(max) ? max : price) * 0.2);
  return clamp(30 * (1 - distance / tolerance), 0, 18);
};

const scoreDates = (preferences: HousingPreferences | null | undefined, listing: Listing) => {
  const listingStart = parseDate(listing.available_from);
  const listingEnd = parseDate(listing.available_until);
  if (!listingStart || !listingEnd) return 0;

  const listingMonths = monthsBetween(listingStart, listingEnd);
  const desiredMonths = preferences?.duration_months;
  const desiredStart = parseDate(preferences?.move_in_date);

  let score = 0;
  if (desiredMonths) {
    const monthGap = Math.abs(listingMonths - desiredMonths);
    score += clamp(14 * (1 - monthGap / Math.max(desiredMonths, 1)), 0, 14);
  }

  if (desiredStart) {
    score += desiredStart >= listingStart && desiredStart <= listingEnd ? 6 : 0;
  } else if (desiredMonths) {
    score += 6;
  }

  return score;
};

const scoreLocation = (preferences: HousingPreferences | null | undefined, listing: Listing) => {
  const location = normalize(preferences?.location_preference);
  if (!location) return 0;

  const listingText = normalize(
    `${listing.building_name} ${listing.address} ${listing.city} ${listing.state} ${listing.zip}`,
  );
  const locationParts = location
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  if (listingText.includes(location)) return 16;
  if (locationParts.some((part) => listingText.includes(part))) return 12;
  return 0;
};

const scoreRoomType = (preferences: HousingPreferences | null | undefined, listing: Listing) => {
  const roomType = preferences?.room_type_preference;
  const roommateCount = preferences?.roommate_count_preference;

  if (roomType && roomType !== 'any') {
    if (roomType === 'private_room') return listing.current_roommates > 0 ? 8 : 2;
    if (listing.floor_plan === roomType) return 8;
  }

  if (!roommateCount || roommateCount === 'any') return 0;
  if (roommateCount === 'solo') return listing.current_roommates === 0 ? 8 : 0;
  if (roommateCount === 'one') return listing.current_roommates === 1 ? 8 : 3;
  return listing.current_roommates >= 2 ? 8 : 2;
};

const scoreRoommates = (preferences: HousingPreferences | null | undefined, listing: Listing) => {
  const gender = preferences?.gender_preference;
  if (!gender || gender === 'any' || listing.roommate_gender === 'none') return 6;
  if (gender === 'female') return listing.roommate_gender === 'all_female' ? 6 : 0;
  if (gender === 'male') return listing.roommate_gender === 'all_male' ? 6 : 0;
  return 0;
};

const scoreAmenities = (preferences: HousingPreferences | null | undefined, listing: Listing) => {
  const preferred = preferences?.amenity_preferences ?? [];
  if (preferred.length === 0) return 0;

  const listingAmenities = new Set([...listing.housing_amenities, ...listing.complex_amenities]);
  const overlap = preferred.filter((amenity) => listingAmenities.has(amenity)).length;
  return clamp((overlap / preferred.length) * 12, 0, 12);
};

export function scoreListingRecommendation(
  preferences: HousingPreferences | null | undefined,
  listing: Listing,
): ListingRecommendationResult {
  const rawScore =
    scoreBudget(preferences, listing) +
    scoreDates(preferences, listing) +
    scoreLocation(preferences, listing) +
    scoreRoomType(preferences, listing) +
    scoreRoommates(preferences, listing) +
    scoreAmenities(preferences, listing);

  const score = Math.round(clamp(rawScore));
  let label = 'Recommended';

  if (score >= 85) {
    label = `${score}% match`;
  } else if (score >= 70) {
    label = 'Great match';
  } else if (score < 45) {
    label = 'Recommended';
  }

  return { score, label };
}

export function rankListingsByRecommendation(
  preferences: HousingPreferences | null | undefined,
  listings: Listing[],
) {
  return [...listings].sort((a, b) => {
    const scoreDelta =
      scoreListingRecommendation(preferences, b).score -
      scoreListingRecommendation(preferences, a).score;
    if (scoreDelta !== 0) return scoreDelta;
    return b.view_count - a.view_count;
  });
}
