import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Car,
  Clock,
  MessageCircle,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import type { Category, Lang, Trip } from '@/types/viora';
import type { ResolvedPhoto } from '@/lib/imageUrls';
import { formatEur, getTripFromPrice } from '@/lib/pricing';
import {
  applyTripOverrides,
  loadTripOverrides,
  OVERRIDES_CHANGED_EVENT,
} from '@/lib/overrides';
import { localize } from '@/lib/i18n';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { useDialogFocusTrap } from '@/lib/useDialogFocusTrap';

type DurationFilter = 'all' | 'short' | 'half' | 'full' | 'long';
type SortKey = 'popular' | 'price-asc' | 'price-desc' | 'duration';

interface Props {
  lang: Lang;
  trips: Trip[];
  photos: Record<string, ResolvedPhoto>;
  initialCategory?: Category;
  basePath: string;
  whatsappNumber: string;
  showSampleBadge: boolean;
  labels: Record<string, string>;
}

const ALL_CATEGORIES: Category[] = ['sea', 'desert', 'private', 'day-trip'];

export default function ExcursionsCatalogue({
  lang,
  trips: initialTrips,
  photos,
  initialCategory,
  basePath,
  whatsappNumber,
  showSampleBadge,
  labels,
}: Props) {
  const [trips, setTrips] = useState<Trip[]>(initialTrips);
  const [selectedCategories, setSelectedCategories] = useState<Category[]>(
    initialCategory ? [initialCategory] : [],
  );
  const [duration, setDuration] = useState<DurationFilter>('all');
  const [maxPrice, setMaxPrice] = useState<number>(200);
  const [familyOnly, setFamilyOnly] = useState(false);
  const [privateOnly, setPrivateOnly] = useState(false);
  const [lunchOnly, setLunchOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('popular');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const openFilterBtnRef = useRef<HTMLButtonElement>(null);
  const filterDialogRef = useRef<HTMLDivElement>(null);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  useDialogFocusTrap(drawerOpen, filterDialogRef, closeDrawer, openFilterBtnRef);

  useEffect(() => {
    const syncOverrides = () => {
      const overrides = loadTripOverrides();
      setTrips(applyTripOverrides(initialTrips, overrides));
    };
    syncOverrides();
    window.addEventListener(OVERRIDES_CHANGED_EVENT, syncOverrides);
    window.addEventListener('storage', syncOverrides);
    return () => {
      window.removeEventListener(OVERRIDES_CHANGED_EVENT, syncOverrides);
      window.removeEventListener('storage', syncOverrides);
    };
  }, [initialTrips]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('cat');
    if (catParam) {
      const parsed = catParam
        .split(',')
        .filter((c): c is Category => ALL_CATEGORIES.includes(c as Category));
      if (parsed.length > 0) setSelectedCategories(parsed);
    }
    const durParam = params.get('dur');
    if (durParam && ['all', 'short', 'half', 'full', 'long'].includes(durParam)) {
      setDuration(durParam as DurationFilter);
    }
    const maxParam = Number(params.get('max'));
    if (Number.isFinite(maxParam) && maxParam >= 20 && maxParam <= 200) {
      setMaxPrice(maxParam);
    }
    if (params.get('family') === '1') setFamilyOnly(true);
    if (params.get('private') === '1') setPrivateOnly(true);
    if (params.get('lunch') === '1') setLunchOnly(true);
    const sortParam = params.get('sort');
    if (sortParam && ['popular', 'price-asc', 'price-desc', 'duration'].includes(sortParam)) {
      setSortBy(sortParam as SortKey);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams();
    if (
      selectedCategories.length > 0 &&
      !(initialCategory && selectedCategories.length === 1 && selectedCategories[0] === initialCategory)
    ) {
      params.set('cat', selectedCategories.join(','));
    }
    if (duration !== 'all') params.set('dur', duration);
    if (maxPrice < 200) params.set('max', String(maxPrice));
    if (familyOnly) params.set('family', '1');
    if (privateOnly) params.set('private', '1');
    if (lunchOnly) params.set('lunch', '1');
    if (sortBy !== 'popular') params.set('sort', sortBy);

    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [
    hydrated,
    selectedCategories,
    duration,
    maxPrice,
    familyOnly,
    privateOnly,
    lunchOnly,
    sortBy,
    initialCategory,
  ]);

  const toggleCategory = (cat: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const clearFilters = () => {
    setSelectedCategories(initialCategory ? [initialCategory] : []);
    setDuration('all');
    setMaxPrice(200);
    setFamilyOnly(false);
    setPrivateOnly(false);
    setLunchOnly(false);
    setSortBy('popular');
  };

  const hasActiveFilters =
    (initialCategory
      ? selectedCategories.length !== 1 || selectedCategories[0] !== initialCategory
      : selectedCategories.length > 0) ||
    duration !== 'all' ||
    maxPrice < 200 ||
    familyOnly ||
    privateOnly ||
    lunchOnly;

  const filteredTrips = useMemo(() => {
    const active = trips.filter((tr) => tr.active);
    const matched = active.filter((tr) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(tr.category)) {
        return false;
      }
      if (duration === 'short' && tr.durationHours > 4) return false;
      if (duration === 'half' && (tr.durationHours <= 4 || tr.durationHours > 6)) return false;
      if (duration === 'full' && (tr.durationHours <= 6 || tr.durationHours > 10)) return false;
      if (duration === 'long' && tr.durationHours <= 10) return false;

      const fromPrice = getTripFromPrice(tr).amount;
      if (fromPrice > maxPrice) return false;

      if (familyOnly && !tr.tags.includes('family')) return false;
      if (privateOnly && !tr.tags.includes('private') && tr.category !== 'private') return false;
      if (lunchOnly && !tr.tags.includes('lunch')) return false;
      return true;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'price-asc') {
        return getTripFromPrice(a).amount - getTripFromPrice(b).amount;
      }
      if (sortBy === 'price-desc') {
        return getTripFromPrice(b).amount - getTripFromPrice(a).amount;
      }
      if (sortBy === 'duration') {
        return a.durationHours - b.durationHours;
      }
      return b.popular - a.popular;
    });
  }, [trips, selectedCategories, duration, maxPrice, familyOnly, privateOnly, lunchOnly, sortBy]);

  const categoryLabels: Record<Category, string> = {
    sea: labels.catSea ?? 'Sea trips',
    desert: labels.catDesert ?? 'Desert',
    private: labels.catPrivate ?? 'Private boats',
    'day-trip': labels.catDayTrip ?? 'Day trips',
  };

  const whatsappHref = buildWhatsAppUrl(
    'Hello Viora, could you help me pick a Hurghada excursion?',
    whatsappNumber,
  );

  const filterFormContent = (
    <div className="space-y-6">
      <div>
        <p className="m-0 mb-2.5 text-sm font-bold text-ink">{labels.category}</p>
        <div className="flex flex-wrap gap-2">
          {ALL_CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => toggleCategory(cat)}
                className={`min-h-[40px] rounded-full px-3.5 text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-sky text-ink border border-sea'
                    : 'bg-mist text-ink border border-[#d0dfec] hover:border-sea'
                }`}
              >
                {categoryLabels[cat]}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="viora-dur-filter" className="mb-2 block text-sm font-bold text-ink">
          {labels.duration}
        </label>
        <select
          id="viora-dur-filter"
          value={duration}
          onChange={(e) => setDuration(e.target.value as DurationFilter)}
          className="input-viora"
        >
          <option value="all">{labels.durationAll}</option>
          <option value="short">{labels.durationShort}</option>
          <option value="half">{labels.durationHalf}</option>
          <option value="full">{labels.durationFull}</option>
          <option value="long">{labels.durationLong}</option>
        </select>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="viora-price-range" className="text-sm font-bold text-ink">
            {labels.maxPrice}
          </label>
          <span className="text-sm font-bold text-sea">
            {maxPrice >= 200 ? labels.anyPrice : formatEur(maxPrice, lang)}
          </span>
        </div>
        <input
          id="viora-price-range"
          type="range"
          min={20}
          max={200}
          step={5}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="h-2 w-full accent-sea cursor-pointer"
        />
        <div className="mt-1 flex justify-between text-xs text-muted">
          <span>{formatEur(20, lang)}</span>
          <span>{formatEur(200, lang)}+</span>
        </div>
      </div>

      <div className="space-y-2.5">
        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-[12px] border border-[#d8e5f0] bg-mist/60 px-3.5">
          <input
            type="checkbox"
            checked={familyOnly}
            onChange={(e) => setFamilyOnly(e.target.checked)}
            className="h-4 w-4 accent-sea"
          />
          <span className="text-sm font-medium text-ink">{labels.familyFriendly}</span>
        </label>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-[12px] border border-[#d8e5f0] bg-mist/60 px-3.5">
          <input
            type="checkbox"
            checked={privateOnly}
            onChange={(e) => setPrivateOnly(e.target.checked)}
            className="h-4 w-4 accent-sea"
          />
          <span className="text-sm font-medium text-ink">{labels.privateLabel}</span>
        </label>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-[12px] border border-[#d8e5f0] bg-mist/60 px-3.5">
          <input
            type="checkbox"
            checked={lunchOnly}
            onChange={(e) => setLunchOnly(e.target.checked)}
            className="h-4 w-4 accent-sea"
          />
          <span className="text-sm font-medium text-ink">{labels.includesLunch}</span>
        </label>
      </div>

      {hasActiveFilters && (
        <button type="button" onClick={clearFilters} className="btn-outline w-full text-sm">
          {labels.clearFilters}
        </button>
      )}
    </div>
  );

  const resultsText = (labels.resultsCount ?? '{count} excursions found').replace(
    '{count}',
    String(filteredTrips.length),
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <aside className="hidden lg:col-span-3 lg:block">
        <div className="card-viora sticky top-[92px] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-ink">{labels.filters}</h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-sea underline cursor-pointer bg-transparent border-0"
              >
                {labels.clearFilters}
              </button>
            )}
          </div>
          {filterFormContent}
        </div>
      </aside>

      <div className="lg:col-span-9">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-white p-3.5 shadow-[0_4px_14px_rgba(11,37,69,0.05)] border border-[#e2edf6]">
          <div className="flex items-center gap-3">
            <button
              ref={openFilterBtnRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="btn-outline px-4 text-sm lg:hidden"
            >
              <SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden="true" />
              {labels.filters}
            </button>
            <p className="m-0 text-sm font-semibold text-ink" aria-live="polite">
              {resultsText}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="viora-sort" className="text-xs font-semibold text-muted">
              {labels.sortBy}
            </label>
            <select
              id="viora-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="min-h-[40px] rounded-[12px] border border-[#c6d7e8] bg-white px-3 text-sm font-medium text-ink"
            >
              <option value="popular">{labels.sortPopular}</option>
              <option value="price-asc">{labels.sortPriceAsc}</option>
              <option value="price-desc">{labels.sortPriceDesc}</option>
              <option value="duration">{labels.sortDuration}</option>
            </select>
          </div>
        </div>

        {filteredTrips.length === 0 ? (
          <div className="card-viora flex flex-col items-center px-6 py-14 text-center">
            <h3 className="font-heading text-2xl font-bold text-ink">{labels.emptyTitle}</h3>
            <p className="mt-2 max-w-md text-sm text-muted">{labels.emptyText}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={clearFilters} className="btn-primary">
                {labels.clearFilters}
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                <MessageCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                {labels.askWhatsApp}
              </a>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredTrips.map((trip) => {
              const titleLoc = localize(trip.title, lang);
              const summaryLoc = localize(trip.summary, lang);
              const durationLoc = localize(trip.durationLabel, lang);
              const cover = trip.images[0];
              const photo = cover ? photos[cover.src] : undefined;
              const coverAlt = cover ? localize(cover.alt, lang).value : titleLoc.value;
              const fromPrice = getTripFromPrice(trip);
              const isBoat = trip.slug.includes('boat');
              const tripUrl = `${basePath}${lang}/excursions/${trip.slug}/`;

              return (
                <article
                  key={trip.slug}
                  className="card-viora group flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(11,37,69,0.12)]"
                >
                  <a href={tripUrl} className="flex h-full flex-col text-inherit no-underline">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-mist">
                      {photo ? (
                        <img
                          src={photo.src}
                          srcSet={photo.srcSet}
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          width={photo.width}
                          height={photo.height}
                          alt={coverAlt}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-mist text-xs font-semibold text-muted">
                          Photo coming
                        </div>
                      )}

                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink shadow-sm">
                        {categoryLabels[trip.category]}
                      </span>

                      {trip.tags.includes('family') && (
                        <span className="absolute bottom-3 left-3 rounded-full bg-sky px-3 py-1 text-xs font-semibold text-ink shadow-sm">
                          {labels.familyFriendly}
                        </span>
                      )}

                      {showSampleBadge && (
                        <span className="absolute right-3 top-3 rounded-full bg-sun px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink shadow-sm">
                          {labels.samplePrice}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                          {durationLoc.value}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Car size={14} strokeWidth={1.75} aria-hidden="true" />
                          {trip.includesPickupAllAreas
                            ? labels.allAreasPickup
                            : labels.pickupIncluded}
                        </span>
                        {fromPrice.minGuests && fromPrice.minGuests > 1 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-mist px-2 py-0.5 font-semibold text-ink">
                            <Users size={13} strokeWidth={1.75} aria-hidden="true" />
                            {(labels.minGuests ?? 'Min. {count} adults').replace(
                              '{count}',
                              String(fromPrice.minGuests),
                            )}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-heading text-[1.18rem] font-bold leading-snug text-ink group-hover:text-sea">
                        {titleLoc.value}
                      </h3>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                        {summaryLoc.value}
                      </p>

                      {titleLoc.isFallback && (
                        <p className="mt-2 text-xs italic text-muted">{labels.translationSoon}</p>
                      )}

                      <div className="mt-auto flex items-end justify-between gap-2 border-t border-[#e5eff7] pt-4">
                        <div>
                          {fromPrice.type === 'per_group' ? (
                            <>
                              <div className="flex items-baseline gap-1">
                                <span className="font-heading text-2xl font-extrabold text-ink">
                                  {formatEur(fromPrice.amount, lang)}
                                </span>
                                <span className="text-xs font-medium text-muted">
                                  {isBoat ? labels.perBoat : labels.perGroup}
                                </span>
                              </div>
                              {fromPrice.maxGuests && fromPrice.perPersonEquivalent && (
                                <p className="m-0 text-xs text-muted">
                                  {(labels.upToPeople ?? 'up to {max} (≈ {each} / person)')
                                    .replace('{max}', String(fromPrice.maxGuests))
                                    .replace('{each}', formatEur(fromPrice.perPersonEquivalent, lang))}
                                </p>
                              )}
                            </>
                          ) : (
                            <div className="flex items-baseline gap-1">
                              <span className="text-xs font-medium text-muted">
                                {(labels.priceFrom ?? 'from').replace('{price}', '').trim()}
                              </span>
                              <span className="font-heading text-2xl font-extrabold text-ink">
                                {formatEur(fromPrice.amount, lang)}
                              </span>
                              <span className="text-xs font-medium text-muted">
                                {labels.perPerson}
                              </span>
                            </div>
                          )}
                        </div>

                        <span className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full bg-sea px-4 text-sm font-semibold text-white">
                          {labels.viewTrip}
                          <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </a>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {drawerOpen && (
        <div
          ref={filterDialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={labels.filters}
          className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close filters overlay"
            onClick={closeDrawer}
            className="fixed inset-0 border-0 bg-ink/55 cursor-default"
          />
          <div className="relative z-10 flex max-h-[86vh] flex-col rounded-t-[24px] bg-white">
            <div className="flex items-center justify-between border-b border-[#e2edf6] px-5 py-4">
              <h2 className="font-heading text-lg font-bold text-ink">{labels.filters}</h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={closeDrawer}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-mist text-ink cursor-pointer border-0"
              >
                <X size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{filterFormContent}</div>
            <div className="border-t border-[#e2edf6] bg-white px-5 py-4">
              <button
                type="button"
                onClick={closeDrawer}
                className="btn-primary w-full"
              >
                {(labels.applyFilters ?? 'Apply ({count} results)').replace(
                  '{count}',
                  String(filteredTrips.length),
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
