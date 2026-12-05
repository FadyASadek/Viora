import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { Lang, PickupArea, Trip } from '@/types/viora';
import { calculateTripPrice, formatEur } from '@/lib/pricing';
import { localize } from '@/lib/i18n';
import {
  applyTripOverride,
  loadTripOverrides,
  OVERRIDES_CHANGED_EVENT,
} from '@/lib/overrides';
import { buildQuickTripInquiry, buildWhatsAppUrl } from '@/lib/whatsapp';

interface Props {
  lang: Lang;
  trip: Trip;
  areas: PickupArea[];
  basePath: string;
  whatsappNumber: string;
  showSampleBadge: boolean;
  labels: Record<string, string>;
}

function getIsoOffset(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function PriceCalculator({
  lang,
  trip: initialTrip,
  areas,
  basePath,
  whatsappNumber,
  showSampleBadge,
  labels,
}: Props) {
  const [trip, setTrip] = useState<Trip>(initialTrip);
  const [tierId, setTierId] = useState<string>(initialTrip.tiers[0]?.id ?? '');
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [dateIso, setDateIso] = useState<string>(() => getIsoOffset(2));
  const [timeSlotId, setTimeSlotId] = useState<string>(initialTrip.timeSlots?.[0]?.id ?? '');
  const [adults, setAdults] = useState<number>(2);
  const [childAges, setChildAges] = useState<number[]>([]);
  const [areaSlug, setAreaSlug] = useState<string>('hurghada');

  const minDate = useMemo(() => getIsoOffset(1), []);
  const maxDate = useMemo(() => getIsoOffset(90), []);

  useEffect(() => {
    const syncOverrides = () => {
      const overrides = loadTripOverrides();
      const updated = applyTripOverride(initialTrip, overrides);
      setTrip(updated);
      const heading = document.querySelector('[data-trip-page-title]');
      if (heading && overrides[initialTrip.slug]?.titleEn) {
        heading.textContent = overrides[initialTrip.slug]!.titleEn!;
      }
    };
    syncOverrides();
    window.addEventListener(OVERRIDES_CHANGED_EVENT, syncOverrides);
    window.addEventListener('storage', syncOverrides);
    return () => {
      window.removeEventListener(OVERRIDES_CHANGED_EVENT, syncOverrides);
      window.removeEventListener('storage', syncOverrides);
    };
  }, [initialTrip]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const areaParam = params.get('area');
    if (areaParam && areas.some((a) => a.slug === areaParam)) {
      setAreaSlug(areaParam);
    }
    const dateParam = params.get('date');
    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) && dateParam >= minDate && dateParam <= maxDate) {
      setDateIso(dateParam);
    }
    const tierParam = params.get('tier');
    if (tierParam && initialTrip.tiers.some((t) => t.id === tierParam)) {
      setTierId(tierParam);
    }
    const adultsParam = Number(params.get('adults'));
    if (Number.isFinite(adultsParam) && adultsParam >= 1 && adultsParam <= 20) {
      setAdults(Math.floor(adultsParam));
    }
  }, [areas, initialTrip.tiers, minDate, maxDate]);

  const selectedArea = useMemo(
    () => areas.find((a) => a.slug === areaSlug) ?? areas[0] ?? null,
    [areas, areaSlug],
  );

  const calc = useMemo(
    () =>
      calculateTripPrice({
        trip,
        tierId,
        optionIds: selectedOptions,
        adults,
        childAges,
        pickupArea: selectedArea,
      }),
    [trip, tierId, selectedOptions, adults, childAges, selectedArea],
  );

  const toggleOption = (optId: string) => {
    setSelectedOptions((prev) =>
      prev.includes(optId) ? prev.filter((id) => id !== optId) : [...prev, optId],
    );
  };

  const addChild = () => {
    if (childAges.length >= 8) return;
    setChildAges((prev) => [...prev, 7]);
  };

  const updateChildAge = (idx: number, age: number) => {
    setChildAges((prev) => prev.map((v, i) => (i === idx ? age : v)));
  };

  const removeChild = (idx: number) => {
    setChildAges((prev) => prev.filter((_, i) => i !== idx));
  };

  const bookingParams = new URLSearchParams({
    trip: trip.slug,
    tier: calc.tier.id,
    date: dateIso,
    adults: String(adults),
    area: areaSlug,
  });
  if (selectedOptions.length > 0) bookingParams.set('options', selectedOptions.join(','));
  if (timeSlotId) bookingParams.set('slot', timeSlotId);
  if (childAges.length > 0) bookingParams.set('children', childAges.join(','));

  const bookHref = `${basePath}${lang}/book/?${bookingParams.toString()}`;
  const tripTitle = localize(trip.title, lang).value;
  const whatsappHref = buildWhatsAppUrl(
    buildQuickTripInquiry(tripTitle, dateIso),
    whatsappNumber,
  );

  const isBoat = trip.slug.includes('boat');

  return (
    <div id="booking-panel" className="card-viora scroll-mt-24 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3 border-b border-[#e5eff7] pb-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink">{labels.title}</h2>
          {calc.priceType === 'per_group' && (
            <p className="m-0 mt-1 text-xs font-medium text-muted">
              {formatEur(calc.groupUnitPrice, lang)} {isBoat ? labels.perBoat : labels.perGroup} ·{' '}
              {(labels.upToPeople ?? 'up to {max} people (≈ {each} / person)')
                .replace('{max}', String(calc.maxGuests))
                .replace('{each}', formatEur(calc.perPersonFullGroup, lang))}
            </p>
          )}
        </div>
        {showSampleBadge && (
          <span className="shrink-0 rounded-full bg-sun px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
            {labels.samplePrice}
          </span>
        )}
      </div>

      <div className="mt-5 space-y-5">
        {trip.tiers.length > 1 && (
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 text-sm font-bold text-ink">{labels.tier}</legend>
            <div className="space-y-2">
              {trip.tiers.map((tier) => {
                const active = tier.id === calc.tier.id;
                const unitPrice =
                  tier.price.type === 'per_group' ? (tier.price.group ?? 0) : (tier.price.adult ?? 0);
                return (
                  <label
                    key={tier.id}
                    className={`flex cursor-pointer items-start justify-between gap-3 rounded-[14px] border p-3 transition ${
                      active
                        ? 'border-sea bg-mist'
                        : 'border-[#d8e5f0] bg-white hover:border-[#9eb9d4]'
                    }`}
                  >
                    <span className="flex items-start gap-2.5">
                      <input
                        type="radio"
                        name="trip-tier"
                        checked={active}
                        onChange={() => setTierId(tier.id)}
                        className="mt-1 h-4 w-4 accent-sea"
                      />
                      <span>
                        <span className="block text-sm font-bold text-ink">
                          {localize(tier.name, lang).value}
                        </span>
                        <span className="block text-xs text-muted">
                          {localize(tier.description, lang).value}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 font-heading text-base font-extrabold text-ink">
                      {formatEur(unitPrice, lang)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {trip.options && trip.options.length > 0 && (
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 text-sm font-bold text-ink">{labels.addons}</legend>
            <div className="space-y-2">
              {trip.options.map((opt) => {
                const checked = selectedOptions.includes(opt.id);
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-[14px] border p-3 transition ${
                      checked ? 'border-sea bg-mist' : 'border-[#d8e5f0] bg-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-sm font-medium text-ink">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOption(opt.id)}
                        className="h-4 w-4 accent-sea"
                      />
                      {localize(opt.name, lang).value}
                    </span>
                    <span className="shrink-0 text-sm font-bold text-sea">
                      +{formatEur(opt.supplementPerPerson, lang)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        <div>
          <label htmlFor="calc-date" className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-ink">
            <Calendar size={15} strokeWidth={1.75} aria-hidden="true" />
            {labels.date}
          </label>
          <input
            id="calc-date"
            type="date"
            min={minDate}
            max={maxDate}
            value={dateIso}
            onChange={(e) => setDateIso(e.target.value)}
            className="input-viora"
          />
        </div>

        {trip.timeSlots && trip.timeSlots.length > 0 && (
          <div>
            <p className="m-0 mb-2 text-sm font-bold text-ink">{labels.timeSlot}</p>
            <div className="flex flex-wrap gap-2">
              {trip.timeSlots.map((slot) => {
                const active = slot.id === timeSlotId;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTimeSlotId(slot.id)}
                    className={`min-h-[44px] rounded-full px-4 text-sm font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-sky text-ink border border-sea'
                        : 'bg-mist text-ink border border-[#d0dfec] hover:border-sea'
                    }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="rounded-[14px] border border-[#dce8f2] bg-mist/60 p-3.5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="block text-sm font-bold text-ink">{labels.adults}</span>
              {calc.priceType === 'per_person' && (
                <span className="text-xs text-muted">
                  {formatEur(calc.adultUnitPrice, lang)} {labels.perPerson}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease adults"
                disabled={adults <= 1}
                onClick={() => setAdults((n) => Math.max(1, n - 1))}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c6d7e8] bg-white text-ink disabled:opacity-40 cursor-pointer"
              >
                <Minus size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <span className="w-8 text-center font-heading text-lg font-bold text-ink">
                {adults}
              </span>
              <button
                type="button"
                aria-label="Increase adults"
                disabled={adults >= 20}
                onClick={() => setAdults((n) => Math.min(20, n + 1))}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#c6d7e8] bg-white text-ink disabled:opacity-40 cursor-pointer"
              >
                <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="border-t border-[#dce8f2] pt-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="block text-sm font-bold text-ink">{labels.children}</span>
                <span className="text-xs text-muted">{labels.childAgeHint}</span>
              </div>
              <button
                type="button"
                onClick={addChild}
                disabled={childAges.length >= 8}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-sea bg-white px-3.5 text-xs font-bold text-sea hover:bg-mist disabled:opacity-40 cursor-pointer"
              >
                <Plus size={14} strokeWidth={2} aria-hidden="true" />
                {labels.addChild}
              </button>
            </div>

            {childAges.length > 0 && (
              <div className="mt-3 space-y-2">
                {childAges.map((age, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <label
                      htmlFor={`child-age-${idx}`}
                      className="flex-1 text-xs font-semibold text-ink"
                    >
                      {(labels.childAgeLabel ?? 'Child {index} age').replace(
                        '{index}',
                        String(idx + 1),
                      )}
                    </label>
                    <select
                      id={`child-age-${idx}`}
                      value={age}
                      onChange={(e) => updateChildAge(idx, Number(e.target.value))}
                      className="min-h-[40px] w-28 rounded-[10px] border border-[#c6d7e8] bg-white px-2.5 text-sm text-ink"
                    >
                      {Array.from({ length: 12 }, (_, a) => (
                        <option key={a} value={a}>
                          {a} {a <= 5 ? `(${labels.free})` : ''}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => removeChild(idx)}
                      aria-label={`${labels.removeChild} ${idx + 1}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d8e5f0] bg-white text-muted hover:text-ink cursor-pointer"
                    >
                      <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="calc-area" className="mb-1.5 block text-sm font-bold text-ink">
            {labels.pickupArea}
          </label>
          <select
            id="calc-area"
            value={areaSlug}
            onChange={(e) => setAreaSlug(e.target.value)}
            className="input-viora"
          >
            {areas.map((area) => {
              const areaName = localize(area.name, lang).value;
              const suppText = trip.includesPickupAllAreas || area.supplementPerBooking === 0
                ? labels.free
                : `+${formatEur(area.supplementPerBooking, lang)}`;
              return (
                <option key={area.slug} value={area.slug}>
                  {areaName} ({suppText})
                </option>
              );
            })}
          </select>
          {trip.includesPickupAllAreas && (
            <p className="m-0 mt-1.5 flex items-center gap-1.5 text-xs font-medium text-sea">
              <Check size={14} strokeWidth={2} aria-hidden="true" />
              {labels.pickupFreeAll}
            </p>
          )}
        </div>

        {calc.minGuestsApplied && (
          <div className="flex items-start gap-2 rounded-[12px] bg-sun/25 px-3.5 py-2.5 text-xs font-semibold text-ink">
            <AlertCircle size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              {(labels.minGuestsNote ?? 'Minimum {min} adults applies.').replace(
                /\{min\}/g,
                String(calc.minGuests),
              )}
            </span>
          </div>
        )}

        {calc.exceedsMaxGuests && (
          <div className="flex items-start gap-2 rounded-[12px] bg-sun/30 px-3.5 py-2.5 text-xs font-semibold text-ink">
            <AlertCircle size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              {(labels.extraBoatsNote ?? 'Max {max} guests per unit — {units} units required.')
                .replace('{max}', String(calc.maxGuests))
                .replace('{units}', String(calc.unitsRequired))}
            </span>
          </div>
        )}

        <div
          aria-live="polite"
          className="rounded-[16px] border border-[#d8e5f0] bg-mist p-4 space-y-2 text-sm"
        >
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-muted">
            {labels.breakdown}
          </p>

          {calc.priceType === 'per_group' ? (
            <div className="flex justify-between gap-2 text-ink">
              <span>
                {calc.unitsRequired} × {localize(calc.tier.name, lang).value}
              </span>
              <span className="font-semibold">{formatEur(calc.baseSubtotal, lang)}</span>
            </div>
          ) : (
            <>
              <div className="flex justify-between gap-2 text-ink">
                <span>
                  {calc.chargedAdults} × {labels.adults} ({formatEur(calc.adultUnitPrice, lang)})
                </span>
                <span className="font-semibold">{formatEur(calc.adultsSubtotal, lang)}</span>
              </div>
              {calc.paidChildren > 0 && (
                <div className="flex justify-between gap-2 text-ink">
                  <span>
                    {calc.paidChildren} × {labels.children} 6–11 ({formatEur(calc.childUnitPrice, lang)})
                  </span>
                  <span className="font-semibold">{formatEur(calc.childrenSubtotal, lang)}</span>
                </div>
              )}
              {calc.freeChildren > 0 && (
                <div className="flex justify-between gap-2 text-muted">
                  <span>{calc.freeChildren} × 0–5</span>
                  <span className="font-semibold">{labels.free}</span>
                </div>
              )}
            </>
          )}

          {calc.selectedOptions.map((opt) => (
            <div key={opt.id} className="flex justify-between gap-2 text-ink">
              <span className="truncate">{localize(opt.name, lang).value}</span>
              <span className="shrink-0 font-semibold">
                +{formatEur(opt.supplementPerPerson * (calc.effectiveAdults + calc.paidChildren), lang)}
              </span>
            </div>
          ))}

          <div className="flex justify-between gap-2 text-ink">
            <span>
              {labels.pickupArea}: {selectedArea ? localize(selectedArea.name, lang).value : ''}
            </span>
            <span className="font-semibold">
              {calc.pickupSupplement === 0
                ? labels.free
                : `+${formatEur(calc.pickupSupplement, lang)}`}
            </span>
          </div>

          <div className="flex items-baseline justify-between border-t border-[#c9dae9] pt-2.5">
            <span className="font-heading text-base font-bold text-ink">{labels.total}</span>
            <span className="font-heading text-2xl font-extrabold text-ink">
              {formatEur(calc.total, lang)}
            </span>
          </div>
        </div>

        <p className="m-0 flex items-start gap-2 text-xs font-medium text-muted">
          <ShieldCheck size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-sea" aria-hidden="true" />
          <span>{labels.cancelNotice}</span>
        </p>

        <div className="flex flex-col gap-2.5">
          <a href={bookHref} className="btn-primary w-full text-center text-base">
            {labels.bookNow}
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp w-full text-center text-sm"
          >
            <MessageCircle size={17} strokeWidth={1.75} aria-hidden="true" />
            {labels.askWhatsApp}
          </a>
        </div>
      </div>
    </div>
  );
}
