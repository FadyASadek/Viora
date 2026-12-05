import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar,
  Clock,
  MessageCircle,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { Lang, PickupArea, Trip } from '@/types/viora';
import type { ResolvedPhoto } from '@/lib/imageUrls';
import {
  addDaysIso,
  computePlanPricing,
  diffNights,
  generateHolidayPlan,
  getSwapCandidates,
  pickTierIdForBudget,
  type PlanBudget,
  type PlanInterest,
  type PlannedDay,
} from '@/lib/planMyDays';
import { formatDateForLocale, formatEur } from '@/lib/pricing';
import { localize } from '@/lib/i18n';
import {
  buildPlanWhatsAppMessage,
  buildWhatsAppUrl,
  formatGuestsSummary,
} from '@/lib/whatsapp';
import { applyTripOverrides, loadTripOverrides } from '@/lib/overrides';
import { useDialogFocusTrap } from '@/lib/useDialogFocusTrap';

interface Props {
  lang: Lang;
  trips: Trip[];
  areas: PickupArea[];
  photos: Record<string, ResolvedPhoto>;
  basePath: string;
  whatsappNumber: string;
  showSampleBadge: boolean;
}

const INTEREST_OPTIONS: { id: PlanInterest; label: string }[] = [
  { id: 'sea', label: 'Red Sea & islands' },
  { id: 'desert', label: 'Desert & safari' },
  { id: 'history', label: 'History (Luxor & Cairo)' },
  { id: 'relax', label: 'Relaxed pace' },
];

const BUDGET_OPTIONS: { id: PlanBudget; label: string; hint: string }[] = [
  { id: 'budget', label: 'Value', hint: 'Group tiers & budget favourites' },
  { id: 'balanced', label: 'Balanced', hint: 'Mix of group & small-group trips' },
  { id: 'comfort', label: 'Comfort', hint: 'Includes private boats & private guides' },
];

function getDefaultArrival(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function PlanMyDaysApp({
  lang,
  trips: initialTrips,
  areas,
  photos,
  basePath,
  whatsappNumber,
  showSampleBadge,
}: Props) {
  const [trips, setTrips] = useState<Trip[]>(initialTrips);
  const [arrivalDate, setArrivalDate] = useState<string>(() => getDefaultArrival());
  const [departureDate, setDepartureDate] = useState<string>(() => addDaysIso(getDefaultArrival(), 7));
  const [interests, setInterests] = useState<PlanInterest[]>(['sea', 'desert', 'history']);
  const [withKids, setWithKids] = useState<boolean>(false);
  const [budget, setBudget] = useState<PlanBudget>('balanced');
  const [adults, setAdults] = useState<number>(2);
  const [childAges, setChildAges] = useState<number[]>([]);
  const [areaSlug, setAreaSlug] = useState<string>('hurghada');
  const [plan, setPlan] = useState<PlannedDay[]>(() =>
    generateHolidayPlan({
      arrivalDate: getDefaultArrival(),
      nights: 7,
      interests: ['sea', 'desert', 'history'],
      withKids: false,
      budget: 'balanced',
      trips: initialTrips,
    }),
  );
  const [swapDayIndex, setSwapDayIndex] = useState<number | null>(null);
  const swapModalRef = useRef<HTMLDivElement>(null);
  const closeSwapModal = useCallback(() => setSwapDayIndex(null), []);
  useDialogFocusTrap(swapDayIndex !== null, swapModalRef, closeSwapModal);

  useEffect(() => {
    const overrides = loadTripOverrides();
    const resolvedTrips = applyTripOverrides(initialTrips, overrides);
    setTrips(resolvedTrips);

    const params = new URLSearchParams(window.location.search);
    const arr = params.get('arrival');
    const dep = params.get('departure');
    const nextArr = arr && /^\d{4}-\d{2}-\d{2}$/.test(arr) ? arr : arrivalDate;
    const nextDep = dep && /^\d{4}-\d{2}-\d{2}$/.test(dep) && dep > nextArr
      ? dep
      : addDaysIso(nextArr, 7);

    if (arr || dep) {
      setArrivalDate(nextArr);
      setDepartureDate(nextDep);
      setPlan(
        generateHolidayPlan({
          arrivalDate: nextArr,
          departureDate: nextDep,
          interests: ['sea', 'desert', 'history'],
          withKids: false,
          budget: 'balanced',
          trips: resolvedTrips,
        }),
      );
    }
  }, [initialTrips]);

  const regenerate = (overrides?: {
    arrivalDate?: string;
    departureDate?: string;
    interests?: PlanInterest[];
    withKids?: boolean;
    budget?: PlanBudget;
  }) => {
    const nextArr = overrides?.arrivalDate ?? arrivalDate;
    const nextDep = overrides?.departureDate ?? departureDate;
    const nextInterests = overrides?.interests ?? interests;
    const nextKids = overrides?.withKids ?? withKids;
    const nextBudget = overrides?.budget ?? budget;

    setPlan(
      generateHolidayPlan({
        arrivalDate: nextArr,
        departureDate: nextDep,
        interests: nextInterests,
        withKids: nextKids,
        budget: nextBudget,
        trips,
      }),
    );
  };

  const toggleInterest = (id: PlanInterest) => {
    const next = interests.includes(id)
      ? interests.length > 1
        ? interests.filter((i) => i !== id)
        : interests
      : [...interests, id];
    setInterests(next);
    regenerate({ interests: next });
  };

  const handleToggleKids = (checked: boolean) => {
    setWithKids(checked);
    const nextChildren = checked && childAges.length === 0 ? [8] : !checked ? [] : childAges;
    setChildAges(nextChildren);
    regenerate({ withKids: checked });
  };

  const handleRemoveDayTrip = (idx: number) => {
    setPlan((prev) =>
      prev.map((day, i) =>
        i === idx ? { ...day, type: 'rest', tripSlug: null, tierId: null } : day,
      ),
    );
  };

  const handleSelectSwapTrip = (trip: Trip) => {
    if (swapDayIndex === null) return;
    setPlan((prev) =>
      prev.map((day, i) =>
        i === swapDayIndex
          ? {
              ...day,
              type: 'trip',
              tripSlug: trip.slug,
              tierId: pickTierIdForBudget(trip, budget),
            }
          : day,
      ),
    );
    setSwapDayIndex(null);
  };

  const selectedArea = useMemo(
    () => areas.find((a) => a.slug === areaSlug) ?? areas[0]!,
    [areas, areaSlug],
  );
  const tripMap = useMemo(() => new Map(trips.map((t) => [t.slug, t])), [trips]);

  const pricing = useMemo(
    () =>
      computePlanPricing({
        plan,
        trips,
        adults,
        childAges,
        pickupArea: selectedArea,
      }),
    [plan, trips, adults, childAges, selectedArea],
  );

  const swapCandidates = useMemo(
    () => (swapDayIndex !== null ? getSwapCandidates(swapDayIndex, plan, trips) : []),
    [swapDayIndex, plan, trips],
  );

  const nightsCount = diffNights(arrivalDate, departureDate);

  const whatsappMessage = useMemo(() => {
    const formattedDays = plan.map((day) => {
      if (day.type === 'arrival') {
        return { dayNumber: day.dayNumber, dateIso: day.dateIso, label: 'Arrival (free day)' };
      }
      if (day.type === 'departure') {
        return { dayNumber: day.dayNumber, dateIso: day.dateIso, label: 'Departure (free day)' };
      }
      if (day.type === 'rest' || !day.tripSlug) {
        return { dayNumber: day.dayNumber, dateIso: day.dateIso, label: 'Rest / beach day' };
      }
      const trip = tripMap.get(day.tripSlug);
      return {
        dayNumber: day.dayNumber,
        dateIso: day.dateIso,
        label: trip ? localize(trip.title, lang).value : day.tripSlug,
        priceEur: pricing.dayPrices[day.dayNumber],
      };
    });

    return buildPlanWhatsAppMessage({
      days: formattedDays,
      guestsSummary: formatGuestsSummary(adults, childAges),
      pickupAreaName: localize(selectedArea.name, lang).value,
      totalEur: pricing.totalEur,
      isSamplePrice: showSampleBadge,
      lang: 'en',
    });
  }, [plan, tripMap, pricing, adults, childAges, selectedArea, lang, showSampleBadge]);

  const whatsappUrl = buildWhatsAppUrl(whatsappMessage, whatsappNumber);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <div className="card-viora sticky top-[92px] p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Sparkles size={20} strokeWidth={1.75} className="text-sea" aria-hidden="true" />
            <h2 className="font-heading text-xl font-bold text-ink">Your holiday details</h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label htmlFor="plan-arrival" className="mb-1.5 block text-sm font-bold text-ink">
                Arrival date
              </label>
              <input
                id="plan-arrival"
                type="date"
                value={arrivalDate}
                onChange={(e) => {
                  const nextArr = e.target.value;
                  const nextDep = departureDate <= nextArr ? addDaysIso(nextArr, 5) : departureDate;
                  setArrivalDate(nextArr);
                  setDepartureDate(nextDep);
                  regenerate({ arrivalDate: nextArr, departureDate: nextDep });
                }}
                className="input-viora"
              />
            </div>

            <div>
              <label htmlFor="plan-departure" className="mb-1.5 block text-sm font-bold text-ink">
                Departure date ({nightsCount} nights)
              </label>
              <input
                id="plan-departure"
                type="date"
                min={addDaysIso(arrivalDate, 2)}
                max={addDaysIso(arrivalDate, 21)}
                value={departureDate}
                onChange={(e) => {
                  const nextDep = e.target.value;
                  setDepartureDate(nextDep);
                  regenerate({ departureDate: nextDep });
                }}
                className="input-viora"
              />
            </div>
          </div>

          <div>
            <p className="m-0 mb-2 text-sm font-bold text-ink">Interests</p>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((opt) => {
                const active = interests.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleInterest(opt.id)}
                    className={`min-h-[40px] rounded-full px-3.5 text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-sky text-ink border border-sea'
                        : 'bg-mist text-ink border border-[#d0dfec]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-[12px] border border-[#d8e5f0] bg-mist/60 px-3.5">
            <span className="text-sm font-bold text-ink">Travelling with kids</span>
            <input
              type="checkbox"
              checked={withKids}
              onChange={(e) => handleToggleKids(e.target.checked)}
              className="h-4 w-4 accent-sea"
            />
          </label>

          <div>
            <p className="m-0 mb-2 text-sm font-bold text-ink">Budget level</p>
            <div className="grid grid-cols-3 gap-2">
              {BUDGET_OPTIONS.map((opt) => {
                const active = budget === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setBudget(opt.id);
                      regenerate({ budget: opt.id });
                    }}
                    className={`min-h-[44px] rounded-[12px] px-2 py-2 text-center text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'bg-ink text-white border border-ink'
                        : 'bg-mist text-ink border border-[#d0dfec]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-[#e5eff7] pt-4">
            <div>
              <label htmlFor="plan-adults" className="mb-1 block text-xs font-bold text-ink">
                Adults
              </label>
              <select
                id="plan-adults"
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="input-viora"
              >
                {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'adult' : 'adults'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="plan-area" className="mb-1 block text-xs font-bold text-ink">
                Pickup area
              </label>
              <select
                id="plan-area"
                value={areaSlug}
                onChange={(e) => setAreaSlug(e.target.value)}
                className="input-viora"
              >
                {areas.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {localize(a.name, lang).value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {withKids && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink">Children ages</span>
                <button
                  type="button"
                  onClick={() => setChildAges((prev) => (prev.length < 6 ? [...prev, 7] : prev))}
                  className="text-xs font-bold text-sea bg-transparent border-0 cursor-pointer underline"
                >
                  + Add child
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {childAges.map((age, idx) => (
                  <div key={idx} className="inline-flex items-center gap-1 rounded-full bg-mist px-2.5 py-1 border border-[#d0dfec]">
                    <select
                      aria-label={`Child ${idx + 1} age`}
                      value={age}
                      onChange={(e) =>
                        setChildAges((prev) =>
                          prev.map((v, i) => (i === idx ? Number(e.target.value) : v)),
                        )
                      }
                      className="bg-transparent text-xs font-bold text-ink border-0"
                    >
                      {Array.from({ length: 12 }, (_, a) => (
                        <option key={a} value={a}>
                          Age {a}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      aria-label={`Remove child ${idx + 1}`}
                      onClick={() => setChildAges((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-muted hover:text-ink bg-transparent border-0 cursor-pointer p-0.5"
                    >
                      <X size={13} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-5 lg:col-span-8">
        <div className="card-viora flex flex-wrap items-center justify-between gap-4 bg-ink p-5 text-white on-dark">
          <div>
            <p className="m-0 text-xs font-semibold uppercase tracking-wider text-sky">
              {formatGuestsSummary(adults, childAges)} · {localize(selectedArea.name, lang).value}
            </p>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="font-heading text-3xl font-extrabold text-white" aria-live="polite">
                {formatEur(pricing.totalEur, lang)}
              </span>
              {showSampleBadge && (
                <span className="rounded-full bg-sun px-2.5 py-0.5 text-[11px] font-bold uppercase text-ink">
                  Sample total
                </span>
              )}
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp"
          >
            <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
            Send this plan on WhatsApp
          </a>
        </div>

        <ol className="space-y-4 list-none p-0 m-0">
          {plan.map((day, idx) => {
            const trip = day.tripSlug ? tripMap.get(day.tripSlug) : null;
            const photo = trip?.images[0] ? photos[trip.images[0].src] : undefined;
            const dayPrice = pricing.dayPrices[day.dayNumber];

            return (
              <li key={day.dayNumber} className="card-viora overflow-hidden p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 min-w-[68px] items-center justify-center rounded-full bg-mist px-3 font-heading text-xs font-extrabold uppercase text-sea">
                      Day {day.dayNumber}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
                      <Calendar size={14} strokeWidth={1.75} aria-hidden="true" />
                      {formatDateForLocale(day.dateIso, lang)}
                    </span>
                  </div>

                  {day.type === 'trip' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSwapDayIndex(idx)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#c6d7e8] bg-white px-3.5 text-xs font-bold text-ink hover:border-sea cursor-pointer"
                      >
                        <ArrowLeftRight size={14} strokeWidth={1.75} aria-hidden="true" />
                        Swap
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveDayTrip(idx)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#e2edf6] bg-mist px-3 text-xs font-semibold text-muted hover:text-ink cursor-pointer"
                      >
                        <Trash2 size={14} strokeWidth={1.75} aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  )}

                  {day.type === 'rest' && (
                    <button
                      type="button"
                      onClick={() => setSwapDayIndex(idx)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-sea bg-white px-3.5 text-xs font-bold text-sea hover:bg-mist cursor-pointer"
                    >
                      <Plus size={14} strokeWidth={2} aria-hidden="true" />
                      Add excursion
                    </button>
                  )}
                </div>

                {day.type === 'arrival' && (
                  <p className="m-0 mt-3 text-sm font-semibold text-ink">
                    Arrival day — left free to check in, swim, and settle into your resort.
                  </p>
                )}

                {day.type === 'departure' && (
                  <p className="m-0 mt-3 text-sm font-semibold text-ink">
                    Departure day — kept free for packing and airport transfer.
                  </p>
                )}

                {day.type === 'rest' && (
                  <p className="m-0 mt-3 text-sm text-muted">
                    Rest &amp; beach day — scheduled automatically every 3–4 days so your holiday stays relaxing.
                  </p>
                )}

                {day.type === 'trip' && trip && (
                  <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                    {photo && (
                      <a
                        href={`${basePath}${lang}/excursions/${trip.slug}/`}
                        className="block h-28 w-full shrink-0 overflow-hidden rounded-[14px] sm:w-40"
                      >
                        <img
                          src={photo.src}
                          alt={localize(trip.title, lang).value}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </a>
                    )}
                    <div className="flex-1 min-w-0">
                      <a
                        href={`${basePath}${lang}/excursions/${trip.slug}/`}
                        className="font-heading text-lg font-bold text-ink no-underline hover:text-sea"
                      >
                        {localize(trip.title, lang).value}
                      </a>
                      <p className="m-0 mt-1 text-sm text-muted line-clamp-2">
                        {localize(trip.summary, lang).value}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} strokeWidth={1.75} aria-hidden="true" />
                          {localize(trip.durationLabel, lang).value}
                        </span>
                        {dayPrice !== undefined && (
                          <span className="font-heading text-base font-extrabold text-ink">
                            {formatEur(dayPrice, lang)} for group
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {swapDayIndex !== null && (
        <div
          ref={swapModalRef}
          role="dialog"
          aria-modal="true"
          aria-label="Choose excursion for this day"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close modal overlay"
            onClick={closeSwapModal}
            className="fixed inset-0 border-0 bg-ink/60 cursor-default"
          />
          <div className="relative z-10 flex max-h-[82vh] w-full max-w-xl flex-col rounded-[24px] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e2edf6] px-6 py-4">
              <h3 className="font-heading text-xl font-bold text-ink">
                Choose trip for Day {plan[swapDayIndex]?.dayNumber}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeSwapModal}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-mist text-ink border-0 cursor-pointer"
              >
                <X size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
              {swapCandidates.map((cand) => (
                <button
                  key={cand.slug}
                  type="button"
                  onClick={() => handleSelectSwapTrip(cand)}
                  className="flex w-full items-center justify-between gap-3 rounded-[14px] border border-[#dce8f2] bg-white p-3.5 text-left transition hover:border-sea hover:bg-mist cursor-pointer"
                >
                  <div>
                    <span className="block font-heading text-base font-bold text-ink">
                      {localize(cand.title, lang).value}
                    </span>
                    <span className="block text-xs text-muted">
                      {localize(cand.durationLabel, lang).value}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-sky px-3 py-1 text-xs font-bold text-ink">
                    Select
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
