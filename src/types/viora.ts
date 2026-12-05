export type Lang = 'en' | 'de' | 'ru';

export type Localized<T = string> = Partial<Record<Lang, T>> & { en: T };

export type Category = 'sea' | 'desert' | 'private' | 'day-trip';

export type TripTag =
  | 'family'
  | 'private'
  | 'lunch'
  | 'non-swimmers'
  | 'adventure'
  | 'history';

export interface PriceRule {
  type: 'per_person' | 'per_group';
  adult?: number;
  child?: number;
  group?: number;
  maxGuests?: number;
  minGuests?: number;
}

export interface TripTier {
  id: string;
  name: Localized;
  description: Localized;
  price: PriceRule;
}

export interface TripOption {
  id: string;
  name: Localized;
  supplementPerPerson: number;
}

export interface TripImage {
  src: string;
  alt: Localized;
  credit: string;
}

export interface Trip {
  slug: string;
  title: Localized;
  summary: Localized;
  description: Localized;
  category: Category;
  tags: TripTag[];
  durationHours: number;
  durationLabel: Localized;
  timeSlots?: { id: string; label: string }[];
  tiers: TripTier[];
  options?: TripOption[];
  includesPickupAllAreas?: boolean;
  highlights: Localized<string[]>;
  itinerary: { time: string; text: Localized }[];
  included: Localized<string[]>;
  excluded: Localized<string[]>;
  goodToKnow: Localized<string[]>;
  faqs: { q: Localized; a: Localized }[];
  images: TripImage[];
  popular: number;
  active: boolean;
  seo: { title: Localized; description: Localized };
}

export interface PickupArea {
  slug: string;
  name: Localized;
  supplementPerBooking: number;
  intro: Localized;
  typicalPickupNote: Localized;
  distanceFromCenterKm?: number;
  direction?: 'north' | 'center' | 'south';
  landingPage?: boolean;
  faqs?: { q: Localized; a: Localized }[];
}

export interface Faq {
  group: string;
  q: Localized;
  a: Localized;
}

export interface TripOverride {
  titleEn?: string;
  active?: boolean;
  tiers?: Record<
    string,
    {
      adult?: number;
      child?: number;
      group?: number;
    }
  >;
}

export type TripOverridesMap = Record<string, TripOverride>;

export type IconName =
  | 'waves'
  | 'sun'
  | 'compass'
  | 'ship'
  | 'car'
  | 'clock'
  | 'map-pin'
  | 'shield-check'
  | 'calendar'
  | 'users'
  | 'check'
  | 'x'
  | 'chevron-down'
  | 'chevron-right'
  | 'arrow-right'
  | 'message-circle'
  | 'mail'
  | 'globe'
  | 'info'
  | 'wind'
  | 'heart'
  | 'landmark'
  | 'sparkles'
  | 'wallet'
  | 'check-circle'
  | 'help-circle'
  | 'instagram'
  | 'facebook';
