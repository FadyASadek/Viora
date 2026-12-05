import type { PickupArea, Trip } from '@/types/viora';
import { calculateTripPrice, getTripFromPrice } from '@/lib/pricing';

export type PlanInterest = 'sea' | 'desert' | 'history' | 'relax';
export type PlanBudget = 'budget' | 'balanced' | 'comfort';

export type PlannedDayType = 'arrival' | 'trip' | 'rest' | 'departure';

export interface PlannedDay {
  dayNumber: number;
  dateIso: string;
  type: PlannedDayType;
  tripSlug: string | null;
  tierId: string | null;
}

export interface PlanInput {
  arrivalDate: string;
  departureDate?: string;
  nights?: number;
  interests: PlanInterest[];
  withKids: boolean;
  budget: PlanBudget;
  trips: Trip[];
}

export const LONG_DAY_TRIP_HOURS = 10;

function parseIsoUtc(iso: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  }
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

function formatIsoUtc(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, offsetDays: number): string {
  const base = parseIsoUtc(isoDate);
  base.setUTCDate(base.getUTCDate() + offsetDays);
  return formatIsoUtc(base);
}

export function diffNights(arrivalDate: string, departureDate: string): number {
  const start = parseIsoUtc(arrivalDate).getTime();
  const end = parseIsoUtc(departureDate).getTime();
  const raw = Math.round((end - start) / 86_400_000);
  return Math.max(1, Math.min(21, raw));
}

export function pickTierIdForBudget(trip: Trip, budget: PlanBudget): string {
  const firstTier = trip.tiers[0];
  if (!firstTier) return '';
  if (budget === 'budget') {
    return firstTier.id;
  }
  if (budget === 'comfort') {
    const privateTier = trip.tiers.find((t) => t.id === 'private');
    if (privateTier) return privateTier.id;
    const smallGroup = trip.tiers.find((t) => t.id === 'small-group');
    if (smallGroup) return smallGroup.id;
    return firstTier.id;
  }
  const smallGroup = trip.tiers.find((t) => t.id === 'small-group');
  return smallGroup ? smallGroup.id : firstTier.id;
}

interface TripScoreContext {
  interests: PlanInterest[];
  withKids: boolean;
  budget: PlanBudget;
  previousTrip: Trip | null;
  usedCategories: Set<string>;
}

function scoreTrip(trip: Trip, ctx: TripScoreContext): number {
  const { interests, withKids, budget, previousTrip, usedCategories } = ctx;
  let score = trip.popular * 4;
  const activeInterests: PlanInterest[] =
    interests.length > 0 ? interests : ['sea', 'desert', 'history'];

  for (const interest of activeInterests) {
    if (interest === 'sea') {
      if (trip.category === 'sea') score += 40;
      if (trip.slug === 'private-speedboat' || trip.slug === 'glass-bottom-boat-private') {
        score += 24;
      }
    }
    if (interest === 'desert') {
      if (trip.category === 'desert') score += 40;
      if (trip.slug === 'private-desert-4x4') score += 26;
    }
    if (interest === 'history') {
      if (trip.tags.includes('history')) score += 46;
    }
    if (interest === 'relax') {
      if (
        trip.slug === 'orange-bay-island-trip' ||
        trip.slug === 'paradise-island-trip' ||
        trip.slug === 'private-speedboat' ||
        trip.slug === 'glass-bottom-boat-private'
      ) {
        score += 30;
      }
      if (trip.durationHours >= LONG_DAY_TRIP_HOURS) {
        score -= 22;
      }
    }
  }

  if (withKids) {
    if (trip.tags.includes('family')) score += 36;
    if (trip.tags.includes('non-swimmers')) score += 14;
    if (trip.durationHours >= LONG_DAY_TRIP_HOURS) score -= 32;
    if (trip.slug === 'beach-horse-riding') score -= 24;
  }

  const fromPrice = getTripFromPrice(trip);
  if (budget === 'budget') {
    if (fromPrice.type === 'per_person' && fromPrice.amount <= 30) score += 26;
    if (trip.category === 'private') score -= 34;
  } else if (budget === 'comfort') {
    if (trip.category === 'private') score += 32;
  }

  if (previousTrip && trip.category !== previousTrip.category) {
    score += 18;
  }
  if (!usedCategories.has(trip.category)) {
    score += 12;
  }

  return score;
}

export function generateHolidayPlan(input: PlanInput): PlannedDay[] {
  const { arrivalDate, departureDate, nights, interests, withKids, budget, trips } = input;

  const totalNights =
    nights !== undefined
      ? Math.max(1, Math.min(21, Math.floor(nights)))
      : departureDate
        ? diffNights(arrivalDate, departureDate)
        : 6;

  const totalDays = totalNights + 1;
  const activeTrips = trips.filter((t) => t.active);
  const plan: PlannedDay[] = [];

  plan.push({
    dayNumber: 1,
    dateIso: addDaysIso(arrivalDate, 0),
    type: 'arrival',
    tripSlug: null,
    tierId: null,
  });

  const usedSlugs = new Set<string>();
  const usedCategories = new Set<string>();
  const maxConsecutiveTrips =
    interests.includes('relax') && totalDays >= 6 ? 2 : 3;

  let consecutiveTrips = 0;
  let previousTrip: Trip | null = null;

  for (let dayIdx = 1; dayIdx < totalDays - 1; dayIdx += 1) {
    const dayNumber = dayIdx + 1;
    const dateIso = addDaysIso(arrivalDate, dayIdx);

    if (consecutiveTrips >= maxConsecutiveTrips) {
      plan.push({
        dayNumber,
        dateIso,
        type: 'rest',
        tripSlug: null,
        tierId: null,
      });
      consecutiveTrips = 0;
      previousTrip = null;
      continue;
    }

    const previousWasLong = previousTrip ? previousTrip.durationHours >= LONG_DAY_TRIP_HOURS : false;

    const candidates = activeTrips.filter((trip) => {
      if (usedSlugs.has(trip.slug)) return false;
      if (previousWasLong && trip.durationHours >= LONG_DAY_TRIP_HOURS) return false;
      return true;
    });

    if (candidates.length === 0) {
      plan.push({
        dayNumber,
        dateIso,
        type: 'rest',
        tripSlug: null,
        tierId: null,
      });
      consecutiveTrips = 0;
      previousTrip = null;
      continue;
    }

    const scoreCtx: TripScoreContext = {
      interests,
      withKids,
      budget,
      previousTrip,
      usedCategories,
    };
    candidates.sort((a, b) => {
      const scoreDiff = scoreTrip(b, scoreCtx) - scoreTrip(a, scoreCtx);
      if (scoreDiff !== 0) return scoreDiff;
      return a.slug.localeCompare(b.slug);
    });

    const chosen = candidates[0]!;
    usedSlugs.add(chosen.slug);
    usedCategories.add(chosen.category);
    consecutiveTrips += 1;
    previousTrip = chosen;

    plan.push({
      dayNumber,
      dateIso,
      type: 'trip',
      tripSlug: chosen.slug,
      tierId: pickTierIdForBudget(chosen, budget),
    });
  }

  plan.push({
    dayNumber: totalDays,
    dateIso: addDaysIso(arrivalDate, totalDays - 1),
    type: 'departure',
    tripSlug: null,
    tierId: null,
  });

  return plan;
}

export function getSwapCandidates(
  dayIndex: number,
  plan: PlannedDay[],
  trips: Trip[],
): Trip[] {
  const prevSlug = dayIndex > 0 ? plan[dayIndex - 1]?.tripSlug : null;
  const nextSlug = dayIndex < plan.length - 1 ? plan[dayIndex + 1]?.tripSlug : null;
  const tripMap = new Map(trips.map((t) => [t.slug, t]));

  const prevIsLong = prevSlug ? (tripMap.get(prevSlug)?.durationHours ?? 0) >= LONG_DAY_TRIP_HOURS : false;
  const nextIsLong = nextSlug ? (tripMap.get(nextSlug)?.durationHours ?? 0) >= LONG_DAY_TRIP_HOURS : false;
  const currentSlug = plan[dayIndex]?.tripSlug ?? null;

  return trips.filter((trip) => {
    if (!trip.active) return false;
    if (trip.slug === currentSlug) return false;
    if ((prevIsLong || nextIsLong) && trip.durationHours >= LONG_DAY_TRIP_HOURS) {
      return false;
    }
    return true;
  });
}

export function computePlanPricing(params: {
  plan: PlannedDay[];
  trips: Trip[];
  adults: number;
  childAges: number[];
  pickupArea?: PickupArea | null;
}): { dayPrices: Record<number, number>; totalEur: number } {
  const { plan, trips, adults, childAges, pickupArea } = params;
  const tripMap = new Map(trips.map((t) => [t.slug, t]));
  const dayPrices: Record<number, number> = {};
  let totalEur = 0;

  for (const day of plan) {
    if (day.type !== 'trip' || !day.tripSlug) continue;
    const trip = tripMap.get(day.tripSlug);
    if (!trip) continue;
    const calc = calculateTripPrice({
      trip,
      tierId: day.tierId ?? undefined,
      adults,
      childAges,
      pickupArea,
    });
    dayPrices[day.dayNumber] = calc.total;
    totalEur += calc.total;
  }

  return { dayPrices, totalEur };
}
