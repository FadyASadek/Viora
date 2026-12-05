import type { Trip, TripOverridesMap } from '@/types/viora';

const STORAGE_KEY = 'viora_demo_trip_overrides_v1';
export const OVERRIDES_CHANGED_EVENT = 'viora:overrides-changed';

export function loadTripOverrides(): TripOverridesMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as TripOverridesMap;
  } catch {
    return {};
  }
}

export function saveTripOverrides(overrides: TripOverridesMap): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    window.dispatchEvent(new CustomEvent(OVERRIDES_CHANGED_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function resetTripOverrides(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(OVERRIDES_CHANGED_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function applyTripOverride(trip: Trip, overrides: TripOverridesMap): Trip {
  const override = overrides[trip.slug];
  if (!override) return trip;

  const updatedTiers = trip.tiers.map((tier) => {
    const tierOverride = override.tiers?.[tier.id];
    if (!tierOverride) return tier;
    return {
      ...tier,
      price: {
        ...tier.price,
        ...(tierOverride.adult !== undefined ? { adult: tierOverride.adult } : {}),
        ...(tierOverride.child !== undefined ? { child: tierOverride.child } : {}),
        ...(tierOverride.group !== undefined ? { group: tierOverride.group } : {}),
      },
    };
  });

  return {
    ...trip,
    title: override.titleEn ? { ...trip.title, en: override.titleEn } : trip.title,
    active: override.active !== undefined ? override.active : trip.active,
    tiers: updatedTiers,
  };
}

export function applyTripOverrides(trips: Trip[], overrides: TripOverridesMap): Trip[] {
  return trips.map((trip) => applyTripOverride(trip, overrides));
}
