import { useCallback, useEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react';
import { ExternalLink, Info, Pencil, RotateCcw, Save, X } from 'lucide-react';
import type { Trip, TripOverride, TripOverridesMap } from '@/types/viora';
import {
  applyTripOverrides,
  loadTripOverrides,
  resetTripOverrides,
  saveTripOverrides,
} from '@/lib/overrides';
import { formatEur, getTripFromPrice } from '@/lib/pricing';
import { useDialogFocusTrap } from '@/lib/useDialogFocusTrap';

interface Props {
  trips: Trip[];
  basePath: string;
}

export default function AdminPreviewApp({ trips: baseTrips, basePath }: Props) {
  const [overrides, setOverrides] = useState<TripOverridesMap>({});
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftActive, setDraftActive] = useState(true);
  const [draftTiers, setDraftTiers] = useState<
    Record<string, { adult?: number; child?: number; group?: number }>
  >({});
  const [toast, setToast] = useState<string | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeDrawer = useCallback(() => setEditingSlug(null), []);
  useDialogFocusTrap(editingSlug !== null, drawerRef, closeDrawer);

  useEffect(() => {
    setOverrides(loadTripOverrides());
  }, []);

  const effectiveTrips = useMemo(
    () => applyTripOverrides(baseTrips, overrides),
    [baseTrips, overrides],
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const openEditor = (trip: Trip) => {
    setEditingSlug(trip.slug);
    setDraftTitle(trip.title.en);
    setDraftActive(trip.active);
    const tierState: Record<string, { adult?: number; child?: number; group?: number }> = {};
    for (const tier of trip.tiers) {
      tierState[tier.id] = {
        ...(tier.price.adult !== undefined ? { adult: tier.price.adult } : {}),
        ...(tier.price.child !== undefined ? { child: tier.price.child } : {}),
        ...(tier.price.group !== undefined ? { group: tier.price.group } : {}),
      };
    }
    setDraftTiers(tierState);
  };

  const handleToggleActive = (trip: Trip) => {
    const nextActive = !trip.active;
    const nextOverrides: TripOverridesMap = {
      ...overrides,
      [trip.slug]: {
        ...(overrides[trip.slug] ?? {}),
        active: nextActive,
      },
    };
    setOverrides(nextOverrides);
    saveTripOverrides(nextOverrides);
    showToast(`${trip.title.en} is now ${nextActive ? 'visible' : 'hidden'} in this browser.`);
  };

  const handleSaveDrawer = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingSlug) return;
    const entry: TripOverride = {
      titleEn: draftTitle.trim() || undefined,
      active: draftActive,
      tiers: draftTiers,
    };
    const nextOverrides: TripOverridesMap = {
      ...overrides,
      [editingSlug]: entry,
    };
    setOverrides(nextOverrides);
    saveTripOverrides(nextOverrides);
    setEditingSlug(null);
    showToast('Saved to this browser. Open the catalogue or trip page to see your edit live.');
  };

  const handleReset = () => {
    resetTripOverrides();
    setOverrides({});
    setEditingSlug(null);
    showToast('Demo data reset to defaults.');
  };

  const editingTrip = editingSlug
    ? effectiveTrips.find((t) => t.slug === editingSlug) ?? null
    : null;

  const activeCount = effectiveTrips.filter((t) => t.active).length;
  const editedCount = Object.keys(overrides).length;

  return (
    <div className="space-y-6">
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border-2 border-ink bg-sun px-5 py-3.5 text-ink"
      >
        <div className="flex items-center gap-2.5 font-heading text-sm font-extrabold uppercase tracking-wide">
          <Info size={19} strokeWidth={2} aria-hidden="true" />
          <span>DEMO — changes stay in this browser only.</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`${basePath}en/excursions/`}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-bold text-white no-underline hover:bg-sea"
          >
            View live catalogue
            <ExternalLink size={13} strokeWidth={2} aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-ink bg-white px-4 text-xs font-bold text-ink hover:bg-mist cursor-pointer"
          >
            <RotateCcw size={13} strokeWidth={2} aria-hidden="true" />
            Reset demo data
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-[14px] border border-sea bg-sky/40 px-4 py-3 text-sm font-semibold text-ink"
        >
          {toast}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-viora p-5">
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-muted">Active trips</p>
          <p className="m-0 mt-1 font-heading text-3xl font-extrabold text-ink">{activeCount}</p>
        </div>
        <div className="card-viora p-5">
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-muted">Hidden trips</p>
          <p className="m-0 mt-1 font-heading text-3xl font-extrabold text-ink">
            {effectiveTrips.length - activeCount}
          </p>
        </div>
        <div className="card-viora p-5">
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-muted">
            Local overrides
          </p>
          <p className="m-0 mt-1 font-heading text-3xl font-extrabold text-sea">{editedCount}</p>
        </div>
      </div>

      <div className="card-viora overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-[#d8e5f0] bg-mist text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3.5 font-bold">Excursion</th>
                <th className="px-4 py-3.5 font-bold">Category</th>
                <th className="px-4 py-3.5 font-bold">Base price</th>
                <th className="px-4 py-3.5 font-bold">Active</th>
                <th className="px-5 py-3.5 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5eff7] bg-white">
              {effectiveTrips.map((trip) => {
                const fromPrice = getTripFromPrice(trip);
                const isEdited = Boolean(overrides[trip.slug]);
                return (
                  <tr key={trip.slug} className={!trip.active ? 'bg-mist/40 opacity-75' : ''}>
                    <td className="px-5 py-3.5">
                      <div className="font-heading font-bold text-ink">
                        {trip.title.en}
                        {isEdited && (
                          <span className="ml-2 rounded-full bg-sky px-2 py-0.5 text-[10px] font-bold uppercase text-ink">
                            Edited
                          </span>
                        )}
                      </div>
                      <a
                        href={`${basePath}en/excursions/${trip.slug}/`}
                        className="text-xs text-sea underline"
                      >
                        /en/excursions/{trip.slug}/
                      </a>
                    </td>
                    <td className="px-4 py-3.5 capitalize text-muted">{trip.category}</td>
                    <td className="px-4 py-3.5 font-heading font-bold text-ink">
                      {formatEur(fromPrice.amount, 'en')}{' '}
                      <span className="font-body text-xs font-normal text-muted">
                        {fromPrice.type === 'per_group' ? '/ group' : '/ adult'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={trip.active}
                        aria-label={`Toggle ${trip.title.en} active`}
                        onClick={() => handleToggleActive(trip)}
                        className={`relative inline-flex h-7 w-12 items-center rounded-full border-0 transition cursor-pointer ${
                          trip.active ? 'bg-sea' : 'bg-[#bfd0e0]'
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                            trip.active ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openEditor(trip)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#c6d7e8] bg-white px-3.5 text-xs font-bold text-ink hover:border-sea cursor-pointer"
                      >
                        <Pencil size={13} strokeWidth={1.75} aria-hidden="true" />
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editingTrip && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${editingTrip.title.en}`}
          className="fixed inset-0 z-50 flex justify-end"
        >
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close edit drawer overlay"
            onClick={closeDrawer}
            className="fixed inset-0 border-0 bg-ink/55 cursor-default"
          />
          <form
            onSubmit={handleSaveDrawer}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#e2edf6] px-6 py-4">
              <h2 className="font-heading text-xl font-bold text-ink">Edit excursion (demo)</h2>
              <button
                type="button"
                aria-label="Close edit drawer"
                onClick={closeDrawer}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-mist text-ink border-0 cursor-pointer"
              >
                <X size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div>
                <label htmlFor="admin-title" className="mb-1.5 block text-sm font-bold text-ink">
                  Excursion title (EN)
                </label>
                <input
                  id="admin-title"
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="input-viora"
                />
              </div>

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-[12px] border border-[#dce8f2] bg-mist/60 px-4">
                <span className="text-sm font-bold text-ink">Visible on website</span>
                <input
                  type="checkbox"
                  checked={draftActive}
                  onChange={(e) => setDraftActive(e.target.checked)}
                  className="h-4 w-4 accent-sea"
                />
              </label>

              <div className="space-y-4">
                <h3 className="font-heading text-base font-bold text-ink">Tier prices (EUR)</h3>
                {editingTrip.tiers.map((tier) => {
                  const vals = draftTiers[tier.id] ?? {};
                  return (
                    <div
                      key={tier.id}
                      className="rounded-[14px] border border-[#dce8f2] bg-mist/50 p-4 space-y-3"
                    >
                      <p className="m-0 text-sm font-bold text-ink">{tier.name.en}</p>
                      {tier.price.type === 'per_group' ? (
                        <div>
                          <label
                            htmlFor={`tier-${tier.id}-group`}
                            className="mb-1 block text-xs font-semibold text-muted"
                          >
                            Group / boat total (€)
                          </label>
                          <input
                            id={`tier-${tier.id}-group`}
                            type="number"
                            min={1}
                            max={2000}
                            value={vals.group ?? tier.price.group ?? 0}
                            onChange={(e) =>
                              setDraftTiers((prev) => ({
                                ...prev,
                                [tier.id]: { ...prev[tier.id], group: Number(e.target.value) },
                              }))
                            }
                            className="input-viora"
                          />
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor={`tier-${tier.id}-adult`}
                              className="mb-1 block text-xs font-semibold text-muted"
                            >
                              Adult price (€)
                            </label>
                            <input
                              id={`tier-${tier.id}-adult`}
                              type="number"
                              min={1}
                              max={2000}
                              value={vals.adult ?? tier.price.adult ?? 0}
                              onChange={(e) =>
                                setDraftTiers((prev) => ({
                                  ...prev,
                                  [tier.id]: { ...prev[tier.id], adult: Number(e.target.value) },
                                }))
                              }
                              className="input-viora"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`tier-${tier.id}-child`}
                              className="mb-1 block text-xs font-semibold text-muted"
                            >
                              Child 6–11 (€)
                            </label>
                            <input
                              id={`tier-${tier.id}-child`}
                              type="number"
                              min={0}
                              max={2000}
                              value={vals.child ?? tier.price.child ?? 0}
                              onChange={(e) =>
                                setDraftTiers((prev) => ({
                                  ...prev,
                                  [tier.id]: { ...prev[tier.id], child: Number(e.target.value) },
                                }))
                              }
                              className="input-viora"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3 border-t border-[#e2edf6] p-5">
              <button
                type="button"
                onClick={() => setEditingSlug(null)}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary flex-1">
                <Save size={16} strokeWidth={1.75} aria-hidden="true" />
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
