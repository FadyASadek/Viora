import { useEffect, useState } from 'react';
import { CalendarPlus, CheckCircle2, Info, MessageCircle } from 'lucide-react';
import type { Lang, PickupArea, Trip } from '@/types/viora';
import { formatDateForLocale, formatEur } from '@/lib/pricing';
import { generateBookingReference } from '@/lib/bookingRef';
import { buildBookingIcs } from '@/lib/ics';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { localize } from '@/lib/i18n';

interface StoredBooking {
  reference: string;
  tripSlug: string;
  tripTitle: string;
  tierName: string;
  optionNames: string[];
  dateIso: string;
  timeSlotLabel: string;
  durationHours: number;
  guestsSummary: string;
  areaName: string;
  hotelName: string;
  roomNumber: string;
  totalEur: number;
  guestName: string;
  guideLanguage: string;
  notes: string;
  messageText: string;
}

interface Props {
  lang: Lang;
  trips: Trip[];
  areas: PickupArea[];
  basePath: string;
  whatsappNumber: string;
  demoBannerText: string;
}

const DEMO_CONFIRM_KEY = 'viora_demo_last_booking_v1';

function buildFallbackBooking(lang: Lang, trips: Trip[], areas: PickupArea[]): StoredBooking {
  const trip = trips[0]!;
  const area = areas[0]!;
  return {
    reference: 'VIO-DEMO-PREVIEW',
    tripSlug: trip.slug,
    tripTitle: localize(trip.title, lang).value,
    tierName: localize(trip.tiers[0]!.name, lang).value,
    optionNames: [],
    dateIso: '2026-12-16',
    timeSlotLabel: trip.timeSlots?.[0]?.label ?? '',
    durationHours: trip.durationHours,
    guestsSummary: '2 adults',
    areaName: localize(area.name, lang).value,
    hotelName: '[Sample Hotel Hurghada]',
    roomNumber: '',
    totalEur: 50,
    guestName: 'Demo Guest',
    guideLanguage: lang === 'de' ? 'German' : lang === 'ru' ? 'Russian' : 'English',
    notes: '',
    messageText: `Demo booking preview for ${localize(trip.title, lang).value}`,
  };
}

export default function BookingConfirmation({
  lang,
  trips,
  areas,
  basePath,
  whatsappNumber,
  demoBannerText,
}: Props) {
  const [booking, setBooking] = useState<StoredBooking>(() =>
    buildFallbackBooking(lang, trips, areas),
  );

  useEffect(() => {
    let loaded: StoredBooking | null = null;
    try {
      const raw = window.sessionStorage.getItem(DEMO_CONFIRM_KEY);
      if (raw) loaded = JSON.parse(raw) as StoredBooking;
    } catch {
      // storage blocked
    }

    if (!loaded) {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get('trip') || trips[0]?.slug || 'orange-bay-island-trip';
      const trip = trips.find((t) => t.slug === slug) ?? trips[0]!;
      const areaSlug = params.get('area') || 'hurghada';
      const area = areas.find((a) => a.slug === areaSlug) ?? areas[0]!;
      const dateIso = params.get('date') || new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10);
      const total = Number(params.get('total')) || 50;
      const ref = params.get('ref') || generateBookingReference();

      loaded = {
        reference: ref,
        tripSlug: trip.slug,
        tripTitle: localize(trip.title, lang).value,
        tierName: localize(trip.tiers[0]!.name, lang).value,
        optionNames: [],
        dateIso,
        timeSlotLabel: trip.timeSlots?.[0]?.label ?? '',
        durationHours: trip.durationHours,
        guestsSummary: '2 adults',
        areaName: localize(area.name, lang).value,
        hotelName: '[Sample Hotel Hurghada]',
        roomNumber: '',
        totalEur: total,
        guestName: 'Demo Guest',
        guideLanguage: lang === 'de' ? 'German' : lang === 'ru' ? 'Russian' : 'English',
        notes: '',
        messageText: `Demo booking ${ref} for ${localize(trip.title, lang).value}`,
      };
    }

    setBooking(loaded);
  }, [trips, areas, lang]);

  const handleDownloadIcs = () => {
    const startHour = booking.timeSlotLabel?.startsWith('13:') ? 13 : 8;
    const icsContent = buildBookingIcs({
      reference: booking.reference,
      title: booking.tripTitle,
      dateIso: booking.dateIso,
      startHour,
      durationHours: booking.durationHours,
      location: `${booking.hotelName}, ${booking.areaName}, Hurghada`,
      description: `DEMO booking reference ${booking.reference}. Guests: ${booking.guestsSummary}. Sample total: ${formatEur(booking.totalEur, lang)}. No real reservation was created.`,
    });

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${booking.reference.toLowerCase()}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const whatsappUrl = buildWhatsAppUrl(
    `Hello Viora, referencing demo booking ${booking.reference} (${booking.tripTitle} on ${booking.dateIso}).`,
    whatsappNumber,
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div
        role="status"
        className="flex items-center justify-center gap-2.5 rounded-[16px] border-2 border-ink bg-sun px-5 py-3.5 text-center font-heading text-sm font-extrabold uppercase tracking-wider text-ink sm:text-base"
      >
        <Info size={20} strokeWidth={2} aria-hidden="true" />
        <span>{demoBannerText}</span>
      </div>

      <div className="card-viora p-6 sm:p-10 text-center">
        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-sky text-ink">
          <CheckCircle2 size={38} strokeWidth={1.75} aria-hidden="true" />
        </div>

        <h1 className="mt-4 font-heading text-3xl font-extrabold text-ink sm:text-4xl">
          Demo request received
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          This screen previews what guests will see once Viora&apos;s live booking system goes online.
        </p>

        <div className="mt-5 inline-flex flex-col items-center rounded-[16px] bg-mist px-6 py-3 border border-[#d0dfec]">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            Demo booking reference
          </span>
          <span className="mt-0.5 font-heading text-2xl font-extrabold tracking-wide text-sea">
            {booking.reference}
          </span>
        </div>

        <dl className="mt-8 grid gap-3 rounded-[16px] border border-[#e2edf6] bg-mist/60 p-5 text-left text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase text-muted">Excursion</dt>
            <dd className="m-0 mt-0.5 font-bold text-ink">
              {booking.tripTitle} ({booking.tierName})
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-muted">Date</dt>
            <dd className="m-0 mt-0.5 font-bold text-ink">
              {formatDateForLocale(booking.dateIso, lang)}
              {booking.timeSlotLabel ? ` · ${booking.timeSlotLabel}` : ''}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-muted">Guests</dt>
            <dd className="m-0 mt-0.5 font-bold text-ink">{booking.guestsSummary}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-muted">Pickup</dt>
            <dd className="m-0 mt-0.5 font-bold text-ink">
              {booking.areaName} — {booking.hotelName}
              {booking.roomNumber ? ` (Room ${booking.roomNumber})` : ''}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-muted">Estimated pickup time</dt>
            <dd className="m-0 mt-0.5 font-semibold text-ink">
              [Exact window confirmed on WhatsApp by 20:00 the evening before]
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase text-muted">Sample total</dt>
            <dd className="m-0 mt-0.5 font-heading text-xl font-extrabold text-ink">
              {formatEur(booking.totalEur, lang)}{' '}
              <span className="rounded-full bg-sun px-2 py-0.5 text-[10px] font-bold uppercase text-ink">
                Sample
              </span>
            </dd>
          </div>
        </dl>

        <div className="mt-8 text-left">
          <h2 className="font-heading text-lg font-bold text-ink">What happens next (in production)</h2>
          <ol className="mt-3 grid gap-3 list-none p-0 sm:grid-cols-3">
            <li className="rounded-[14px] border border-[#e2edf6] bg-white p-4">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sky text-xs font-extrabold text-ink">
                1
              </span>
              <p className="m-0 mt-2 text-sm font-bold text-ink">Instant voucher</p>
              <p className="m-0 mt-1 text-xs text-muted">
                Confirmation sent by WhatsApp and email with your booking code.
              </p>
            </li>
            <li className="rounded-[14px] border border-[#e2edf6] bg-white p-4">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sky text-xs font-extrabold text-ink">
                2
              </span>
              <p className="m-0 mt-2 text-sm font-bold text-ink">Evening pickup notice</p>
              <p className="m-0 mt-1 text-xs text-muted">
                Exact driver pickup time and gate instructions arrive by 20:00 the day before.
              </p>
            </li>
            <li className="rounded-[14px] border border-[#e2edf6] bg-white p-4">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sky text-xs font-extrabold text-ink">
                3
              </span>
              <p className="m-0 mt-2 text-sm font-bold text-ink">Free 24h changes</p>
              <p className="m-0 mt-1 text-xs text-muted">
                Need to shift dates or cancel? Message us up to 24 h ahead for free.
              </p>
            </li>
          </ol>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={handleDownloadIcs} className="btn-primary">
            <CalendarPlus size={18} strokeWidth={1.75} aria-hidden="true" />
            Add to calendar (.ics)
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp"
          >
            <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
            Contact on WhatsApp
          </a>

          <a href={`${basePath}${lang}/excursions/`} className="btn-outline">
            Browse more excursions
          </a>
        </div>
      </div>
    </div>
  );
}
