import type {
  Category,
  Lang,
  PickupArea,
  PriceRule,
  Trip,
  TripOption,
  TripTier,
} from '@/types/viora';

export const CHILD_FREE_MAX_AGE = 5;
export const CHILD_PAID_MAX_AGE = 11;
export const DEFAULT_CHILD_PRICE_RATIO = 0.6;

export interface PriceCalculationInput {
  trip: Trip;
  tierId?: string;
  optionIds?: string[];
  adults: number;
  childAges: number[];
  pickupArea?: PickupArea | null;
}

export interface PriceCalculationResult {
  tier: TripTier;
  priceType: PriceRule['type'];
  requestedAdults: number;
  effectiveAdults: number;
  chargedAdults: number;
  paidChildren: number;
  freeChildren: number;
  totalGuests: number;
  seatedGuests: number;
  adultUnitPrice: number;
  childUnitPrice: number;
  groupUnitPrice: number;
  maxGuests: number;
  minGuests: number;
  minGuestsApplied: boolean;
  unitsRequired: number;
  exceedsMaxGuests: boolean;
  perPersonFullGroup: number;
  adultsSubtotal: number;
  childrenSubtotal: number;
  baseSubtotal: number;
  selectedOptions: TripOption[];
  optionsSubtotal: number;
  pickupSupplement: number;
  pickupIncludedFree: boolean;
  total: number;
}

export interface TripFromPrice {
  amount: number;
  type: PriceRule['type'];
  maxGuests?: number;
  perPersonEquivalent?: number;
  minGuests?: number;
}

export function getChildUnitPrice(rule: PriceRule): number {
  if (rule.child !== undefined) {
    return Math.max(0, Math.round(rule.child));
  }
  if (rule.adult !== undefined) {
    return Math.round(rule.adult * DEFAULT_CHILD_PRICE_RATIO);
  }
  return 0;
}

export function partitionGuestCounts(adults: number, childAges: number[]) {
  const safeAdults = Math.max(1, Math.floor(Number.isFinite(adults) ? adults : 1));
  let freeChildren = 0;
  let paidChildren = 0;
  let adultAgedChildren = 0;

  for (const rawAge of childAges) {
    const age = Math.max(0, Math.floor(Number.isFinite(rawAge) ? rawAge : 0));
    if (age <= CHILD_FREE_MAX_AGE) {
      freeChildren += 1;
    } else if (age <= CHILD_PAID_MAX_AGE) {
      paidChildren += 1;
    } else {
      adultAgedChildren += 1;
    }
  }

  const effectiveAdults = safeAdults + adultAgedChildren;
  const seatedGuests = effectiveAdults + paidChildren;
  const totalGuests = seatedGuests + freeChildren;

  return {
    requestedAdults: safeAdults,
    effectiveAdults,
    paidChildren,
    freeChildren,
    seatedGuests,
    totalGuests,
  };
}

export function calculateTripPrice(input: PriceCalculationInput): PriceCalculationResult {
  const { trip, tierId, optionIds = [], adults, childAges, pickupArea } = input;
  const fallbackTier = trip.tiers[0];
  if (!fallbackTier) {
    throw new Error(`Trip "${trip.slug}" has no pricing tiers.`);
  }
  const tier = trip.tiers.find((t) => t.id === tierId) ?? fallbackTier;
  const rule = tier.price;

  const counts = partitionGuestCounts(adults, childAges);
  const selectedOptions = (trip.options ?? []).filter((opt) => optionIds.includes(opt.id));
  const pickupIncludedFree = Boolean(trip.includesPickupAllAreas);
  const pickupSupplement = pickupIncludedFree
    ? 0
    : Math.max(0, Math.round(pickupArea?.supplementPerBooking ?? 0));

  const optionsGuestCount = counts.effectiveAdults + counts.paidChildren;
  const optionsSubtotal = selectedOptions.reduce(
    (sum, opt) => sum + Math.round(opt.supplementPerPerson) * optionsGuestCount,
    0,
  );

  if (rule.type === 'per_group') {
    const groupUnitPrice = Math.max(0, Math.round(rule.group ?? 0));
    const maxGuests = Math.max(1, Math.floor(rule.maxGuests ?? 6));
    const unitsRequired = Math.max(1, Math.ceil(counts.seatedGuests / maxGuests));
    const exceedsMaxGuests = unitsRequired > 1;
    const baseSubtotal = groupUnitPrice * unitsRequired;
    const perPersonFullGroup = Math.round(groupUnitPrice / maxGuests);

    return {
      tier,
      priceType: 'per_group',
      requestedAdults: counts.requestedAdults,
      effectiveAdults: counts.effectiveAdults,
      chargedAdults: counts.effectiveAdults,
      paidChildren: counts.paidChildren,
      freeChildren: counts.freeChildren,
      totalGuests: counts.totalGuests,
      seatedGuests: counts.seatedGuests,
      adultUnitPrice: 0,
      childUnitPrice: 0,
      groupUnitPrice,
      maxGuests,
      minGuests: 1,
      minGuestsApplied: false,
      unitsRequired,
      exceedsMaxGuests,
      perPersonFullGroup,
      adultsSubtotal: 0,
      childrenSubtotal: 0,
      baseSubtotal,
      selectedOptions,
      optionsSubtotal,
      pickupSupplement,
      pickupIncludedFree,
      total: baseSubtotal + optionsSubtotal + pickupSupplement,
    };
  }

  const adultUnitPrice = Math.max(0, Math.round(rule.adult ?? 0));
  const childUnitPrice = getChildUnitPrice(rule);
  const minGuests = Math.max(1, Math.floor(rule.minGuests ?? 1));
  const minGuestsApplied = counts.effectiveAdults < minGuests;
  const chargedAdults = minGuestsApplied ? minGuests : counts.effectiveAdults;

  const adultsSubtotal = chargedAdults * adultUnitPrice;
  const childrenSubtotal = counts.paidChildren * childUnitPrice;
  const baseSubtotal = adultsSubtotal + childrenSubtotal;

  return {
    tier,
    priceType: 'per_person',
    requestedAdults: counts.requestedAdults,
    effectiveAdults: counts.effectiveAdults,
    chargedAdults,
    paidChildren: counts.paidChildren,
    freeChildren: counts.freeChildren,
    totalGuests: counts.totalGuests,
    seatedGuests: counts.seatedGuests,
    adultUnitPrice,
    childUnitPrice,
    groupUnitPrice: 0,
    maxGuests: 0,
    minGuests,
    minGuestsApplied,
    unitsRequired: 1,
    exceedsMaxGuests: false,
    perPersonFullGroup: 0,
    adultsSubtotal,
    childrenSubtotal,
    baseSubtotal,
    selectedOptions,
    optionsSubtotal,
    pickupSupplement,
    pickupIncludedFree,
    total: baseSubtotal + optionsSubtotal + pickupSupplement,
  };
}

export function getTripFromPrice(trip: Trip): TripFromPrice {
  const firstTier = trip.tiers[0];
  if (!firstTier) {
    return { amount: 0, type: 'per_person' };
  }

  let best: TripFromPrice | null = null;
  for (const tier of trip.tiers) {
    const rule = tier.price;
    const candidateAmount = rule.type === 'per_group' ? (rule.group ?? 0) : (rule.adult ?? 0);
    if (!best || candidateAmount < best.amount) {
      best = {
        amount: Math.round(candidateAmount),
        type: rule.type,
        maxGuests: rule.maxGuests,
        perPersonEquivalent:
          rule.type === 'per_group' && rule.maxGuests
            ? Math.round(candidateAmount / rule.maxGuests)
            : undefined,
        minGuests: rule.minGuests,
      };
    }
  }

  return best ?? { amount: 0, type: firstTier.price.type };
}

export function getTripPriceWithAreaSupplement(trip: Trip, area: PickupArea): TripFromPrice {
  const base = getTripFromPrice(trip);
  const supplement = trip.includesPickupAllAreas ? 0 : area.supplementPerBooking;
  const amount = base.amount + supplement;
  return {
    ...base,
    amount,
    perPersonEquivalent:
      base.type === 'per_group' && base.maxGuests
        ? Math.round(amount / base.maxGuests)
        : undefined,
  };
}

export function getCategoryMinPrices(
  trips: Trip[],
): Record<Category, { amount: number; type: PriceRule['type'] } | null> {
  const result: Record<Category, { amount: number; type: PriceRule['type'] } | null> = {
    sea: null,
    desert: null,
    private: null,
    'day-trip': null,
  };

  for (const trip of trips) {
    if (!trip.active) continue;
    const fromPrice = getTripFromPrice(trip);
    const current = result[trip.category];
    if (!current || fromPrice.amount < current.amount) {
      result[trip.category] = { amount: fromPrice.amount, type: fromPrice.type };
    }
  }

  return result;
}

const LOCALE_MAP: Record<Lang, string> = {
  en: 'en-IE',
  de: 'de-DE',
  ru: 'ru-RU',
};

export function formatEur(amount: number, lang: Lang = 'en'): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat(LOCALE_MAP[lang], {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(rounded);
  return formatted.replace(/\u00A0/g, ' ');
}

export function formatDateForLocale(isoDate: string, lang: Lang = 'en'): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat(LOCALE_MAP[lang], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
