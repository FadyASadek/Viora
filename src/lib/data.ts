import type { Faq, PickupArea, Trip } from '@/types/viora';
import tripsRaw from '@/content/trips.json';
import areasRaw from '@/content/areas.json';
import faqsRaw from '@/content/faqs.json';

const TRIPS: Trip[] = tripsRaw as Trip[];
const AREAS: PickupArea[] = areasRaw as PickupArea[];
const FAQS: Faq[] = faqsRaw as Faq[];

export function getAllTrips(): Trip[] {
  return TRIPS;
}

export function getActiveTrips(): Trip[] {
  return TRIPS.filter((trip) => trip.active);
}

export function getPopularTrips(limit: number = 6): Trip[] {
  return [...getActiveTrips()].sort((a, b) => b.popular - a.popular).slice(0, limit);
}

export function getTripBySlug(slug: string): Trip | undefined {
  return TRIPS.find((trip) => trip.slug === slug);
}

export function getRelatedTrips(trip: Trip, limit: number = 3): Trip[] {
  const candidates = getActiveTrips().filter((item) => item.slug !== trip.slug);
  candidates.sort((a, b) => {
    const aSameCat = a.category === trip.category ? 1 : 0;
    const bSameCat = b.category === trip.category ? 1 : 0;
    if (bSameCat !== aSameCat) return bSameCat - aSameCat;
    return b.popular - a.popular;
  });
  return candidates.slice(0, limit);
}

export function getAllPickupAreas(): PickupArea[] {
  return AREAS;
}

export function getLandingPickupAreas(): PickupArea[] {
  return AREAS.filter((area) => area.landingPage);
}

export function getPickupAreaBySlug(slug: string): PickupArea | undefined {
  return AREAS.find((area) => area.slug === slug);
}

export function getAllFaqs(): Faq[] {
  return FAQS;
}

export function getFaqGroups(): { group: string; items: Faq[] }[] {
  const map = new Map<string, Faq[]>();
  for (const faq of FAQS) {
    const list = map.get(faq.group) ?? [];
    list.push(faq);
    map.set(faq.group, list);
  }
  return Array.from(map.entries()).map(([group, items]) => ({ group, items }));
}
