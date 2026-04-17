import type { HousingPreferences, RoommateCandidate } from '../types';

export interface RoommateCompatibilityResult {
  score: number;
  reasons: string[];
}

const overlaps = (aMin: number, aMax: number, bMin: number, bMax: number) =>
  Math.max(aMin, bMin) <= Math.min(aMax, bMax);

const same = <T>(a?: T | null, b?: T | null) => Boolean(a && b && a === b);

const compatibleDate = (current?: HousingPreferences | null, candidate?: HousingPreferences | null) => {
  if (!current?.duration_months || !candidate?.duration_months) return false;
  return Math.abs(current.duration_months - candidate.duration_months) <= 2;
};

export function scoreRoommateCompatibility(
  currentPreferences: HousingPreferences | null | undefined,
  candidate: RoommateCandidate,
): RoommateCompatibilityResult {
  const candidatePreferences = candidate.preferences;
  let earned = 0;
  let possible = 0;
  const reasons: string[] = [];

  if (currentPreferences?.budget_min != null && currentPreferences?.budget_max != null) {
    possible += 25;
    if (
      overlaps(
        currentPreferences.budget_min,
        currentPreferences.budget_max,
        candidatePreferences.budget_min,
        candidatePreferences.budget_max,
      )
    ) {
      earned += 25;
      reasons.push('Compatible budget range');
    }
  }

  if (currentPreferences?.duration_months || currentPreferences?.move_in_date) {
    possible += 15;
    if (compatibleDate(currentPreferences, candidatePreferences)) {
      earned += 15;
      reasons.push('Similar timing');
    }
  }

  if (currentPreferences?.sleep_style || candidatePreferences.sleep_style) {
    possible += 15;
    if (same(currentPreferences?.sleep_style, candidatePreferences.sleep_style)) {
      earned += 15;
      reasons.push('Similar sleep schedule');
    }
  }

  if (currentPreferences?.cleanliness || candidatePreferences.cleanliness) {
    possible += 15;
    if (same(currentPreferences?.cleanliness, candidatePreferences.cleanliness)) {
      earned += 15;
      reasons.push('Similar cleanliness habits');
    }
  }

  if (currentPreferences?.guest_preference || candidatePreferences.guest_preference) {
    possible += 10;
    if (same(currentPreferences?.guest_preference, candidatePreferences.guest_preference)) {
      earned += 10;
      reasons.push('Aligned guest preference');
    }
  }

  if (currentPreferences?.noise_tolerance || candidatePreferences.noise_tolerance) {
    possible += 10;
    if (same(currentPreferences?.noise_tolerance, candidatePreferences.noise_tolerance)) {
      earned += 10;
      reasons.push('Both prefer a similar noise level');
    }
  }

  if (currentPreferences?.roommate_count_preference) {
    possible += 10;
    if (
      currentPreferences.roommate_count_preference === 'any' ||
      currentPreferences.roommate_count_preference === candidatePreferences.roommate_count_preference
    ) {
      earned += 10;
      reasons.push('Roommate count works for both of you');
    }
  }

  const score = possible === 0 ? 0 : Math.round((earned / possible) * 100);

  return {
    score,
    reasons: reasons.slice(0, 3),
  };
}

export function rankRoommateCandidates(
  currentPreferences: HousingPreferences | null | undefined,
  candidates: RoommateCandidate[],
) {
  return [...candidates].sort(
    (a, b) =>
      scoreRoommateCompatibility(currentPreferences, b).score -
      scoreRoommateCompatibility(currentPreferences, a).score,
  );
}
