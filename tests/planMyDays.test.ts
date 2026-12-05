import { describe, expect, it } from 'vitest';
import {
  computePlanPricing,
  generateHolidayPlan,
  getSwapCandidates,
  LONG_DAY_TRIP_HOURS,
} from '@/lib/planMyDays';
import { getAllTrips, getPickupAreaBySlug } from '@/lib/data';

describe('Plan My Days engine', () => {
  const trips = getAllTrips();
  const tripMap = new Map(trips.map((t) => [t.slug, t]));

  it('is strictly deterministic for identical inputs', () => {
    const input = {
      arrivalDate: '2026-12-10',
      departureDate: '2026-12-17',
      interests: ['sea', 'desert', 'history'] as ('sea' | 'desert' | 'history')[],
      withKids: false,
      budget: 'balanced' as const,
      trips,
    };

    expect(generateHolidayPlan(input)).toEqual(generateHolidayPlan(input));
  });

  it('leaves arrival and departure days free and inserts rest days every 3-4 days', () => {
    const plan = generateHolidayPlan({
      arrivalDate: '2026-12-10',
      nights: 7,
      interests: ['sea', 'desert', 'history'],
      withKids: false,
      budget: 'balanced',
      trips,
    });

    expect(plan).toHaveLength(8);
    expect(plan[0]?.type).toBe('arrival');
    expect(plan[0]?.tripSlug).toBeNull();
    expect(plan[plan.length - 1]?.type).toBe('departure');
    expect(plan[plan.length - 1]?.tripSlug).toBeNull();

    let maxRun = 0;
    let currentRun = 0;
    let restCount = 0;
    for (const day of plan) {
      if (day.type === 'trip') {
        currentRun += 1;
        maxRun = Math.max(maxRun, currentRun);
      } else {
        if (day.type === 'rest') restCount += 1;
        currentRun = 0;
      }
    }
    expect(maxRun).toBeLessThanOrEqual(3);
    expect(restCount).toBeGreaterThanOrEqual(1);
  });

  it('never schedules two long day trips back-to-back even when history is the sole interest', () => {
    const plan = generateHolidayPlan({
      arrivalDate: '2026-12-10',
      nights: 6,
      interests: ['history'],
      withKids: false,
      budget: 'balanced',
      trips,
    });

    for (let i = 1; i < plan.length; i += 1) {
      const prev = plan[i - 1]?.tripSlug ? tripMap.get(plan[i - 1]!.tripSlug!) : null;
      const curr = plan[i]?.tripSlug ? tripMap.get(plan[i]!.tripSlug!) : null;
      if (prev && curr) {
        expect(
          prev.durationHours >= LONG_DAY_TRIP_HOURS && curr.durationHours >= LONG_DAY_TRIP_HOURS,
        ).toBe(false);
      }
    }
  });

  it('does not repeat trips and filters swap candidates adjacent to a long day trip', () => {
    const plan = generateHolidayPlan({
      arrivalDate: '2026-12-10',
      nights: 6,
      interests: ['history', 'sea'],
      withKids: false,
      budget: 'balanced',
      trips,
    });

    const chosenSlugs = plan.filter((d) => d.tripSlug).map((d) => d.tripSlug);
    expect(new Set(chosenSlugs).size).toBe(chosenSlugs.length);

    const longIdx = plan.findIndex(
      (d) => d.tripSlug && (tripMap.get(d.tripSlug)?.durationHours ?? 0) >= LONG_DAY_TRIP_HOURS,
    );
    expect(longIdx).toBeGreaterThan(0);

    const adjacentCandidates = getSwapCandidates(longIdx + 1, plan, trips);
    expect(adjacentCandidates.every((t) => t.durationHours < LONG_DAY_TRIP_HOURS)).toBe(true);
  });

  it('computes group totals accurately across scheduled days with pickup supplement', () => {
    const plan = generateHolidayPlan({
      arrivalDate: '2026-12-10',
      nights: 4,
      interests: ['sea', 'desert'],
      withKids: true,
      budget: 'budget',
      trips,
    });

    const makadi = getPickupAreaBySlug('makadi-bay')!;
    const pricing = computePlanPricing({
      plan,
      trips,
      adults: 2,
      childAges: [5, 9],
      pickupArea: makadi,
    });

    const tripDays = plan.filter((d) => d.type === 'trip');
    expect(Object.keys(pricing.dayPrices)).toHaveLength(tripDays.length);
    const summed = Object.values(pricing.dayPrices).reduce((a, b) => a + b, 0);
    expect(pricing.totalEur).toBe(summed);
    expect(pricing.totalEur).toBeGreaterThan(0);
  });
});
