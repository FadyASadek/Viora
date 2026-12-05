import { describe, expect, it } from 'vitest';
import type { Lang } from '@/types/viora';
import {
  buildBookingMessage,
  buildMailtoUrl,
  buildPlanWhatsAppMessage,
  buildWhatsAppUrl,
} from '@/lib/whatsapp';
import { generateBookingReference } from '@/lib/bookingRef';
import { buildBookingIcs } from '@/lib/ics';
import { switchLangUrl } from '@/lib/i18n';
import { applyTripOverride } from '@/lib/overrides';
import { getTripBySlug } from '@/lib/data';

describe('WhatsApp, ICS, routing, and override helpers', () => {
  it('formats structured WhatsApp booking hand-off text with sample price indicator', () => {
    const msg = buildBookingMessage({
      tripTitle: 'Orange Bay Island Trip',
      tierName: 'Group',
      dateIso: '2026-12-16',
      adults: 2,
      childAges: [9],
      pickupAreaName: 'Makadi Bay',
      hotelName: 'Steigenberger Makadi',
      totalEur: 75,
      isSamplePrice: true,
      guestName: 'Anna Weber',
      guideLanguage: 'German',
      notes: 'Vegetarian lunch please',
      lang: 'en',
    });

    expect(msg).toContain("Hello Viora, I'd like to book:");
    expect(msg).toContain('Trip: Orange Bay Island Trip (Group)');
    expect(msg).toContain('Date: Wed 16 Dec 2026');
    expect(msg).toContain('Guests: 2 adults, 1 child (age 9)');
    expect(msg).toContain('Pickup: Makadi Bay — Hotel: Steigenberger Makadi');
    expect(msg).toContain('Total: €75 (sample)');
    expect(msg).toContain('Name: Anna Weber · Guide language: German');
    expect(msg).toContain('Notes: Vegetarian lunch please');
  });

  it.each([
    ['+20 100 123 4567', 'https://wa.me/201001234567?text=Hi%20Viora'],
    ['+20XXXXXXXXXX', 'https://wa.me/?text=Hi%20Viora'],
  ])('builds wa.me link for phone %s', (phone, expected) => {
    expect(buildWhatsAppUrl('Hi Viora', phone)).toBe(expected);
  });

  it('builds encoded mailto links and multi-day plan WhatsApp summaries', () => {
    const mailto = buildMailtoUrl('bookings@viora-demo.example', 'Booking request', 'Hello\nWorld');
    expect(mailto).toContain('mailto:bookings@viora-demo.example?');
    expect(mailto).toContain('subject=Booking%20request');

    const planMsg = buildPlanWhatsAppMessage({
      days: [
        { dayNumber: 1, dateIso: '2026-12-10', label: 'Arrival (free day)' },
        { dayNumber: 2, dateIso: '2026-12-11', label: 'Orange Bay Island Trip', priceEur: 50 },
      ],
      guestsSummary: '2 adults',
      pickupAreaName: 'Hurghada (all hotels)',
      totalEur: 50,
    });
    expect(planMsg).toContain('Day 2');
    expect(planMsg).toContain('€50');
    expect(planMsg).toContain('Estimated total: €50 (sample)');
  });

  it('generates VIO-YYYYMMDD-XXXX references and valid RFC5545 calendar downloads', () => {
    const ref = generateBookingReference(new Date('2026-12-16T10:00:00Z'), () => 0);
    expect(ref).toBe('VIO-20261216-AAAA');

    const ics = buildBookingIcs({
      reference: ref,
      title: 'Orange Bay Island Trip',
      dateIso: '2026-12-16',
      startHour: 8,
      durationHours: 8,
      location: 'Makadi Bay, Hurghada',
      description: 'Demo booking confirmation',
    });
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('DTSTART:20261216T080000');
    expect(ics).toContain('DTEND:20261216T160000');
    expect(ics).toContain('SUMMARY:Viora (DEMO): Orange Bay Island Trip');
    expect(ics).toContain('END:VCALENDAR');
  });

  it.each<[string, Lang, string, string]>([
    ['/en/excursions/orange-bay-island-trip/', 'de', '/', '/de/excursions/orange-bay-island-trip/'],
    ['/viora-demo/de/from/makadi-bay/', 'ru', '/viora-demo/', '/viora-demo/ru/from/makadi-bay/'],
  ])('switches %s to %s under base %s', (pathname, target, base, expected) => {
    expect(switchLangUrl(pathname, target, base)).toBe(expected);
  });

  it('applies browser admin overrides immutably without mutating base trip data', () => {
    const orangeBay = getTripBySlug('orange-bay-island-trip')!;
    const updated = applyTripOverride(orangeBay, {
      'orange-bay-island-trip': {
        titleEn: 'Orange Bay VIP Sample',
        active: false,
        tiers: { group: { adult: 35, child: 20 } },
      },
    });

    expect(updated.title.en).toBe('Orange Bay VIP Sample');
    expect(updated.active).toBe(false);
    expect(updated.tiers[0]?.price.adult).toBe(35);
    expect(updated.tiers[0]?.price.child).toBe(20);
    expect(orangeBay.tiers[0]?.price.adult).toBe(25);
  });
});
