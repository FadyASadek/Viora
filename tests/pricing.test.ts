import { describe, expect, it } from 'vitest';
import type { Lang } from '@/types/viora';
import {
  calculateTripPrice,
  formatEur,
  getCategoryMinPrices,
  getChildUnitPrice,
  getTripFromPrice,
  getTripPriceWithAreaSupplement,
} from '@/lib/pricing';
import { getAllTrips, getPickupAreaBySlug, getTripBySlug } from '@/lib/data';

describe('pricing rules', () => {
  const orangeBay = getTripBySlug('orange-bay-island-trip')!;
  const speedboat = getTripBySlug('private-speedboat')!;
  const cairo = getTripBySlug('cairo-day-trip')!;
  const cityTour = getTripBySlug('hurghada-city-tour')!;
  const hurghada = getPickupAreaBySlug('hurghada')!;
  const makadi = getPickupAreaBySlug('makadi-bay')!;
  const somaBay = getPickupAreaBySlug('soma-bay')!;

  it('partitions child ages into 0-5 free, 6-11 child rate, and 12+ adult with per-booking pickup', () => {
    const result = calculateTripPrice({
      trip: orangeBay,
      adults: 2,
      childAges: [5, 9, 12],
      pickupArea: makadi,
    });

    expect(result.effectiveAdults).toBe(3);
    expect(result.paidChildren).toBe(1);
    expect(result.freeChildren).toBe(1);
    expect(result.adultsSubtotal).toBe(75);
    expect(result.childrenSubtotal).toBe(15);
    expect(result.pickupSupplement).toBe(10);
    expect(result.total).toBe(100);
  });

  it('defaults omitted child price to 60% of adult price rounded to integer EUR', () => {
    expect(getChildUnitPrice({ type: 'per_person', adult: 33 })).toBe(20);
    expect(getChildUnitPrice({ type: 'per_person', adult: 25, child: 14 })).toBe(14);
  });

  it('charges minGuests adults for solo bookings on minimum-2 trips and clears flag once met', () => {
    const solo = calculateTripPrice({
      trip: cityTour,
      adults: 1,
      childAges: [],
      pickupArea: hurghada,
    });
    expect(solo.minGuestsApplied).toBe(true);
    expect(solo.chargedAdults).toBe(2);
    expect(solo.total).toBe(40);

    const pair = calculateTripPrice({
      trip: cityTour,
      adults: 2,
      childAges: [],
      pickupArea: hurghada,
    });
    expect(pair.minGuestsApplied).toBe(false);
    expect(pair.total).toBe(40);
  });

  it('keeps infants 0-5 off private transfer seat count and quotes a second boat above maxGuests', () => {
    const sixPlusInfant = calculateTripPrice({
      trip: speedboat,
      adults: 6,
      childAges: [3],
      pickupArea: hurghada,
    });
    expect(sixPlusInfant.unitsRequired).toBe(1);
    expect(sixPlusInfant.exceedsMaxGuests).toBe(false);
    expect(sixPlusInfant.perPersonFullGroup).toBe(20);
    expect(sixPlusInfant.total).toBe(120);

    const groupOfSeven = calculateTripPrice({
      trip: speedboat,
      adults: 7,
      childAges: [],
      pickupArea: somaBay,
    });
    expect(groupOfSeven.unitsRequired).toBe(2);
    expect(groupOfSeven.exceedsMaxGuests).toBe(true);
    expect(groupOfSeven.baseSubtotal).toBe(240);
    expect(groupOfSeven.pickupSupplement).toBe(20);
    expect(groupOfSeven.total).toBe(260);
  });

  it('applies tier selection, per-person option supplements for ages 6+, and free all-area pickup on Cairo', () => {
    const result = calculateTripPrice({
      trip: cairo,
      tierId: 'small-group',
      optionIds: ['gem-upgrade'],
      adults: 2,
      childAges: [8, 3],
      pickupArea: somaBay,
    });

    expect(result.pickupIncludedFree).toBe(true);
    expect(result.pickupSupplement).toBe(0);
    expect(result.adultsSubtotal).toBe(190);
    expect(result.childrenSubtotal).toBe(57);
    expect(result.optionsSubtotal).toBe(45);
    expect(result.total).toBe(292);
  });

  it('derives category minimum prices directly from active trip data', () => {
    const mins = getCategoryMinPrices(getAllTrips());
    expect(mins.sea).toEqual({ amount: 25, type: 'per_person' });
    expect(mins.desert).toEqual({ amount: 20, type: 'per_person' });
    expect(mins.private).toEqual({ amount: 80, type: 'per_group' });
    expect(mins['day-trip']).toEqual({ amount: 20, type: 'per_person' });
  });

  it('adds area pickup supplement to standard trips but keeps all-area day trips unchanged', () => {
    expect(getTripFromPrice(orangeBay).amount).toBe(25);
    expect(getTripPriceWithAreaSupplement(orangeBay, makadi).amount).toBe(35);
    expect(getTripPriceWithAreaSupplement(cairo, somaBay).amount).toBe(70);
  });

  it.each<[number, Lang, string]>([
    [25, 'en', '€25'],
    [25, 'de', '25 €'],
    [120, 'ru', '120 €'],
  ])('formats %i EUR for locale %s as %s', (amount, lang, expected) => {
    expect(formatEur(amount, lang)).toBe(expected);
  });
});
