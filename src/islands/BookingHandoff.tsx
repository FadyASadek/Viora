import { useEffect, useMemo, useState, type SyntheticEvent } from 'react';
import { ArrowLeft, CheckCircle2, Copy, Mail, MessageCircle } from 'lucide-react';
import type { Lang, PickupArea, Trip } from '@/types/viora';
import { calculateTripPrice, formatDateForLocale, formatEur } from '@/lib/pricing';
import { localize } from '@/lib/i18n';
import { applyTripOverrides, loadTripOverrides } from '@/lib/overrides';
import {
  buildBookingMessage,
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatGuestsSummary,
} from '@/lib/whatsapp';
import { generateBookingReference } from '@/lib/bookingRef';

interface Props {
  lang: Lang;
  trips: Trip[];
  areas: PickupArea[];
  basePath: string;
  whatsappNumber: string;
  contactEmail: string;
  showSampleBadge: boolean;
  labels: Record<string, string>;
}

const DEMO_CONFIRM_KEY = 'viora_demo_last_booking_v1';

function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function BookingHandoff({
  lang,
  trips: initialTrips,
  areas,
  basePath,
  whatsappNumber,
  contactEmail,
  showSampleBadge,
  labels,
}: Props) {
  const [trips, setTrips] = useState<Trip[]>(initialTrips);
  const [tripSlug, setTripSlug] = useState<string>(initialTrips[0]?.slug ?? '');
  const [tierId, setTierId] = useState<string>('');
  const [optionIds, setOptionIds] = useState<string[]>([]);
  const [dateIso, setDateIso] = useState<string>(() => tomorrowIso());
  const [slotId, setSlotId] = useState<string>('');
  const [adults, setAdults] = useState<number>(2);
  const [childAges, setChildAges] = useState<number[]>([]);
  const [areaSlug, setAreaSlug] = useState<string>('hurghada');

  const [fullName, setFullName] = useState('');
  const [hotelName, setHotelName] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [whatsappInput, setWhatsappInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [guideLanguage, setGuideLanguage] = useState(
    lang === 'de' ? 'German' : lang === 'ru' ? 'Russian' : 'English',
  );
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const overrides = loadTripOverrides();
    setTrips(applyTripOverrides(initialTrips, overrides));

    const params = new URLSearchParams(window.location.search);
    const tSlug = params.get('trip');
    if (tSlug && initialTrips.some((t) => t.slug === tSlug)) {
      setTripSlug(tSlug);
    }
    const tTier = params.get('tier');
    if (tTier) setTierId(tTier);
    const opts = params.get('options');
    if (opts) setOptionIds(opts.split(',').filter(Boolean));
    const dt = params.get('date');
    if (dt && /^\d{4}-\d{2}-\d{2}$/.test(dt)) setDateIso(dt);
    const sl = params.get('slot');
    if (sl) setSlotId(sl);
    const ad = Number(params.get('adults'));
    if (Number.isFinite(ad) && ad >= 1) setAdults(Math.min(20, Math.floor(ad)));
    const ch = params.get('children');
    if (ch) {
      const ages = ch
        .split(',')
        .map(Number)
        .filter((n) => Number.isFinite(n) && n >= 0 && n <= 17);
      setChildAges(ages);
    }
    const ar = params.get('area');
    if (ar && areas.some((a) => a.slug === ar)) setAreaSlug(ar);
  }, [initialTrips, areas]);

  const trip = useMemo(
    () => trips.find((t) => t.slug === tripSlug) ?? trips[0]!,
    [trips, tripSlug],
  );
  const area = useMemo(
    () => areas.find((a) => a.slug === areaSlug) ?? areas[0]!,
    [areas, areaSlug],
  );

  const calc = useMemo(
    () =>
      calculateTripPrice({
        trip,
        tierId: tierId || undefined,
        optionIds,
        adults,
        childAges,
        pickupArea: area,
      }),
    [trip, tierId, optionIds, adults, childAges, area],
  );

  const slotLabel = trip.timeSlots?.find((s) => s.id === slotId)?.label;
  const tripTitle = localize(trip.title, lang).value;
  const tierName = localize(calc.tier.name, lang).value;
  const areaName = localize(area.name, lang).value;
  const optionNames = calc.selectedOptions.map((o) => localize(o.name, lang).value);

  const messageText = useMemo(
    () =>
      buildBookingMessage({
        tripTitle,
        tierName,
        optionNames,
        dateIso,
        timeSlotLabel: slotLabel,
        adults,
        childAges,
        pickupAreaName: areaName,
        hotelName,
        roomNumber,
        totalEur: calc.total,
        isSamplePrice: showSampleBadge,
        guestName: fullName,
        guideLanguage,
        notes,
        lang: 'en',
      }),
    [
      tripTitle,
      tierName,
      optionNames,
      dateIso,
      slotLabel,
      adults,
      childAges,
      areaName,
      hotelName,
      roomNumber,
      calc.total,
      showSampleBadge,
      fullName,
      guideLanguage,
      notes,
    ],
  );

  const whatsappUrl = buildWhatsAppUrl(messageText, whatsappNumber);
  const mailtoUrl = buildMailtoUrl(
    contactEmail,
    `Viora booking request: ${tripTitle} (${dateIso})`,
    messageText,
  );

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (hotelName.trim().length < 2) {
      next.hotelName = 'Please enter your hotel or resort name.';
    }
    const digits = whatsappInput.replace(/\D/g, '');
    if (digits.length < 7) {
      next.whatsapp = 'Enter a valid WhatsApp number with country code (e.g. +49 170 1234567).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleDemoConfirm = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    const reference = generateBookingReference();
    const payload = {
      reference,
      tripSlug: trip.slug,
      tripTitle,
      tierName,
      optionNames,
      dateIso,
      timeSlotLabel: slotLabel ?? '',
      durationHours: trip.durationHours,
      guestsSummary: formatGuestsSummary(adults, childAges),
      areaName,
      hotelName: hotelName.trim(),
      roomNumber: roomNumber.trim(),
      totalEur: calc.total,
      guestName: fullName.trim(),
      guideLanguage,
      notes: notes.trim(),
      messageText,
    };

    try {
      window.sessionStorage.setItem(DEMO_CONFIRM_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors in private browsing
    }

    const confirmQs = new URLSearchParams({
      ref: reference,
      trip: trip.slug,
      date: dateIso,
      total: String(calc.total),
      area: area.slug,
    });
    window.location.href = `${basePath}${lang}/book/confirmed/?${confirmQs.toString()}`;
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const editTripUrl = `${basePath}${lang}/excursions/${trip.slug}/?area=${encodeURIComponent(area.slug)}&date=${encodeURIComponent(dateIso)}&tier=${encodeURIComponent(calc.tier.id)}&adults=${adults}`;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <form onSubmit={handleDemoConfirm} noValidate className="card-viora p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5eff7] pb-4">
            <h2 className="font-heading text-2xl font-bold text-ink">{labels.yourDetails}</h2>
            <a
              href={editTripUrl}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sea no-underline hover:underline"
            >
              <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
              {labels.backToTrip}
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="book-trip-select" className="mb-1.5 block text-sm font-bold text-ink">
                Excursion
              </label>
              <select
                id="book-trip-select"
                value={trip.slug}
                onChange={(e) => {
                  setTripSlug(e.target.value);
                  setTierId('');
                  setOptionIds([]);
                  setSlotId('');
                }}
                className="input-viora"
              >
                {trips
                  .filter((t) => t.active)
                  .map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {localize(item.title, lang).value}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label htmlFor="book-date" className="mb-1.5 block text-sm font-bold text-ink">
                Date
              </label>
              <input
                id="book-date"
                type="date"
                value={dateIso}
                onChange={(e) => setDateIso(e.target.value)}
                className="input-viora"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="book-name" className="mb-1.5 block text-sm font-bold text-ink">
                {labels.fullName} *
              </label>
              <input
                id="book-name"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Anna Weber"
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'err-name' : undefined}
                className="input-viora"
              />
              {errors.fullName && (
                <p id="err-name" className="m-0 mt-1 text-xs font-semibold text-red-700">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="book-hotel" className="mb-1.5 block text-sm font-bold text-ink">
                {labels.hotelName} *
              </label>
              <input
                id="book-hotel"
                type="text"
                required
                value={hotelName}
                onChange={(e) => setHotelName(e.target.value)}
                placeholder="Steigenberger Al Dau Beach"
                aria-invalid={Boolean(errors.hotelName)}
                aria-describedby={errors.hotelName ? 'err-hotel' : undefined}
                className="input-viora"
              />
              {errors.hotelName && (
                <p id="err-hotel" className="m-0 mt-1 text-xs font-semibold text-red-700">
                  {errors.hotelName}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="book-room" className="mb-1.5 block text-sm font-bold text-ink">
                {labels.roomNumber}
              </label>
              <input
                id="book-room"
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="e.g. 412"
                className="input-viora"
              />
            </div>

            <div>
              <label htmlFor="book-guide-lang" className="mb-1.5 block text-sm font-bold text-ink">
                {labels.guideLang}
              </label>
              <select
                id="book-guide-lang"
                value={guideLanguage}
                onChange={(e) => setGuideLanguage(e.target.value)}
                className="input-viora"
              >
                <option value="English">English</option>
                <option value="German">Deutsch (German)</option>
                <option value="Russian">Русский (Russian)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="book-whatsapp" className="mb-1.5 block text-sm font-bold text-ink">
                {labels.whatsapp} *
              </label>
              <input
                id="book-whatsapp"
                type="tel"
                required
                autoComplete="tel"
                value={whatsappInput}
                onChange={(e) => setWhatsappInput(e.target.value)}
                placeholder="+49 170 1234567"
                aria-invalid={Boolean(errors.whatsapp)}
                aria-describedby={errors.whatsapp ? 'err-wa' : undefined}
                className="input-viora"
              />
              {errors.whatsapp && (
                <p id="err-wa" className="m-0 mt-1 text-xs font-semibold text-red-700">
                  {errors.whatsapp}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="book-email" className="mb-1.5 block text-sm font-bold text-ink">
                {labels.email} *
              </label>
              <input
                id="book-email"
                type="email"
                required
                autoComplete="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="anna@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'err-email' : undefined}
                className="input-viora"
              />
              {errors.email && (
                <p id="err-email" className="m-0 mt-1 text-xs font-semibold text-red-700">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="book-notes" className="mb-1.5 block text-sm font-bold text-ink">
              {labels.notes}
            </label>
            <textarea
              id="book-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Child seat request, vegetarian lunch, or preferred pickup note..."
              className="input-viora min-h-[88px] resize-y"
            />
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp flex-1 text-center"
            >
              <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
              {labels.sendWhatsApp}
            </a>

            <a href={mailtoUrl} className="btn-outline flex-1 text-center">
              <Mail size={18} strokeWidth={1.75} aria-hidden="true" />
              {labels.sendEmail}
            </a>

            <button type="submit" className="btn-primary w-full text-center">
              <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden="true" />
              {labels.completeDemo}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-6 lg:col-span-5">
        <div className="card-viora p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="m-0 text-xs font-bold uppercase tracking-wider text-muted">
                Selection summary
              </p>
              <h3 className="mt-1 font-heading text-xl font-bold text-ink">{tripTitle}</h3>
              <p className="m-0 mt-0.5 text-sm text-muted">{tierName}</p>
            </div>
            {showSampleBadge && (
              <span className="shrink-0 rounded-full bg-sun px-2.5 py-1 text-[11px] font-bold uppercase text-ink">
                {labels.samplePrice}
              </span>
            )}
          </div>

          <dl className="mt-4 space-y-2 border-t border-[#e5eff7] pt-4 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Date</dt>
              <dd className="m-0 font-semibold text-ink">
                {formatDateForLocale(dateIso, lang)}
                {slotLabel ? ` · ${slotLabel}` : ''}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Guests</dt>
              <dd className="m-0 font-semibold text-ink">
                {formatGuestsSummary(adults, childAges)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Pickup</dt>
              <dd className="m-0 font-semibold text-ink">
                {areaName} (
                {calc.pickupSupplement === 0 ? 'Free' : `+${formatEur(calc.pickupSupplement, lang)}`}
                )
              </dd>
            </div>
            {optionNames.length > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-muted">Upgrade</dt>
                <dd className="m-0 text-right font-semibold text-ink">{optionNames.join(', ')}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-[#d8e5f0] pt-3">
              <dt className="font-heading text-base font-bold text-ink">Total</dt>
              <dd className="m-0 font-heading text-2xl font-extrabold text-ink">
                {formatEur(calc.total, lang)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="card-viora p-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-heading text-base font-bold text-ink">{labels.messagePreview}</h3>
            <button
              type="button"
              onClick={copyMessage}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#c6d7e8] bg-mist px-3 text-xs font-semibold text-ink cursor-pointer hover:border-sea"
            >
              <Copy size={13} strokeWidth={1.75} aria-hidden="true" />
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="m-0 whitespace-pre-wrap rounded-[14px] border border-[#dce8f2] bg-mist p-4 font-body text-xs leading-relaxed text-ink">
            {messageText}
          </pre>
        </div>
      </div>
    </div>
  );
}
