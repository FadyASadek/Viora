import { useState } from 'react';
import {
  ArrowRight,
  Baby,
  Compass,
  Heart,
  Landmark,
  LifeBuoy,
  Wind,
} from 'lucide-react';
import type { Lang, Trip } from '@/types/viora';
import type { ResolvedPhoto } from '@/lib/imageUrls';
import { formatEur, getTripFromPrice } from '@/lib/pricing';
import { localize } from '@/lib/i18n';

interface Props {
  lang: Lang;
  trips: Trip[];
  photos: Record<string, ResolvedPhoto>;
  basePath: string;
  showSampleBadge: boolean;
}

interface Scenario {
  id: string;
  title: string;
  subtitle: string;
  icon: 'wind' | 'kids' | 'nonswim' | 'history' | 'islands' | 'romantic';
  explanation: string;
  tip?: string;
  recommendedSlugs: string[];
  comparison?: 'luxor-cairo' | 'islands';
}

const SCENARIOS: Scenario[] = [
  {
    id: 'wind',
    title: 'The marina is closed today (wind)',
    subtitle: 'What still runs smoothly when Red Sea boats are paused',
    icon: 'wind',
    explanation:
      'All Hurghada sea departures — including Orange Bay, Paradise Island, Dolphin House, private boats, and the Semi-Submarine — follow Egyptian port authority safety clearances. When strong winds close the marina, land and desert trips operate normally without delay.',
    tip: 'Remember: if you already booked a sea trip and the port closes, our weather guarantee gives you a free date change or a full refund.',
    recommendedSlugs: ['super-safari', 'private-desert-4x4', 'hurghada-city-tour'],
  },
  {
    id: 'kids',
    title: 'Travelling with small kids',
    subtitle: 'Short durations, shade, calm boarding, and ages 0–5 free',
    icon: 'kids',
    explanation:
      'With younger children, shorter 3–5 hour excursions and waist-deep sandy beaches beat 16-hour coach drives. Children aged 0–5 travel free on our sample policy, and ages 6–11 pay the reduced child rate.',
    tip: 'Avoid Beach Horse Riding for children under 8, and skip 18-hour Cairo bus trips with toddlers.',
    recommendedSlugs: ['semi-submarine', 'glass-bottom-boat-private', 'super-safari'],
  },
  {
    id: 'non-swimmers',
    title: "I can't swim",
    subtitle: 'Experience Red Sea coral reefs and islands without deep water',
    icon: 'nonswim',
    explanation:
      'You do not need to swim to enjoy Hurghada’s coral reefs. Both the Private Glass-Bottom Boat and the Semi-Submarine keep you completely dry with panoramic views of fish and coral gardens, while Orange Bay has knee-to-waist-deep sandy shallows.',
    recommendedSlugs: ['glass-bottom-boat-private', 'semi-submarine', 'orange-bay-island-trip'],
  },
  {
    id: 'history',
    title: 'Only one day for history',
    subtitle: 'Luxor vs Cairo compared side by side',
    icon: 'history',
    explanation:
      'Both Luxor and Cairo are doable in one memorable day from Hurghada, with free hotel pickup from every resort area. Pick Luxor for ancient temples, royal painted tombs, and a shorter drive — or pick Cairo to stand beside the Great Pyramids and visit the new Grand Egyptian Museum.',
    recommendedSlugs: ['luxor-day-trip', 'cairo-day-trip'],
    comparison: 'luxor-cairo',
  },
  {
    id: 'islands',
    title: 'Orange Bay vs Paradise Island vs Dolphin House',
    subtitle: 'Pick the right full-day Red Sea boat trip for your style',
    icon: 'islands',
    explanation:
      'All three include hotel transfer, snorkel gear, and fresh lunch on board, yet they deliver very different days on the water. Compare sandy beach time, reef focus, and wildlife below.',
    recommendedSlugs: ['orange-bay-island-trip', 'paradise-island-trip', 'dolphin-house-snorkeling'],
    comparison: 'islands',
  },
  {
    id: 'romantic',
    title: 'Romantic / couples',
    subtitle: 'Private charters, uncrowded sunset trails, and flexible timing',
    icon: 'romantic',
    explanation:
      'Skip large 40-person boats and group convoys. Charter your own private speedboat to reach Giftun reefs ahead of the crowd, or watch golden hour fall across the Eastern Desert from a private 4×4 or sunset beach ride.',
    recommendedSlugs: ['private-speedboat', 'private-desert-4x4', 'beach-horse-riding'],
  },
];

function ScenarioIcon({ name }: { name: Scenario['icon'] }) {
  switch (name) {
    case 'wind':
      return <Wind size={22} strokeWidth={1.75} aria-hidden="true" />;
    case 'kids':
      return <Baby size={22} strokeWidth={1.75} aria-hidden="true" />;
    case 'nonswim':
      return <LifeBuoy size={22} strokeWidth={1.75} aria-hidden="true" />;
    case 'history':
      return <Landmark size={22} strokeWidth={1.75} aria-hidden="true" />;
    case 'islands':
      return <Compass size={22} strokeWidth={1.75} aria-hidden="true" />;
    case 'romantic':
      return <Heart size={22} strokeWidth={1.75} aria-hidden="true" />;
  }
}

export default function HelpMeDecideApp({
  lang,
  trips,
  photos,
  basePath,
  showSampleBadge,
}: Props) {
  const [selectedId, setSelectedId] = useState<string>(SCENARIOS[0]!.id);
  const tripMap = new Map(trips.map((t) => [t.slug, t]));
  const active = SCENARIOS.find((s) => s.id === selectedId) ?? SCENARIOS[0]!;
  const recommended = active.recommendedSlugs
    .map((slug) => tripMap.get(slug))
    .filter((t): t is Trip => Boolean(t));

  return (
    <div className="space-y-8">
      <div
        role="tablist"
        aria-label="Decision scenarios"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {SCENARIOS.map((sc) => {
          const isSelected = sc.id === active.id;
          return (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`panel-${sc.id}`}
              id={`tab-${sc.id}`}
              onClick={() => setSelectedId(sc.id)}
              className={`flex items-start gap-3.5 rounded-[20px] p-5 text-left transition cursor-pointer ${
                isSelected
                  ? 'bg-ink text-white shadow-[0_10px_28px_rgba(11,37,69,0.18)] border-2 border-ink on-dark'
                  : 'bg-white text-ink border border-[#d8e5f0] hover:border-sea shadow-[0_4px_14px_rgba(11,37,69,0.05)]'
              }`}
            >
              <span
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                  isSelected ? 'bg-sun text-ink' : 'bg-mist text-sea'
                }`}
              >
                <ScenarioIcon name={sc.icon} />
              </span>
              <span>
                <span className="block font-heading text-base font-bold leading-snug">
                  {sc.title}
                </span>
                <span
                  className={`mt-1 block text-xs leading-relaxed ${
                    isSelected ? 'text-sky' : 'text-muted'
                  }`}
                >
                  {sc.subtitle}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <section
        id={`panel-${active.id}`}
        role="tabpanel"
        aria-labelledby={`tab-${active.id}`}
        className="card-viora p-6 sm:p-8 space-y-6"
      >
        <div>
          <h2 className="font-heading text-2xl font-bold text-ink sm:text-3xl">{active.title}</h2>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">
            {active.explanation}
          </p>
          {active.tip && (
            <p className="mt-3 rounded-[14px] bg-sky/35 px-4 py-3 text-sm font-semibold text-ink">
              {active.tip}
            </p>
          )}
        </div>

        {active.comparison === 'luxor-cairo' && (
          <div className="overflow-x-auto rounded-[16px] border border-[#dce8f2]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-ink text-white">
                <tr>
                  <th className="p-3.5 font-heading">Factor</th>
                  <th className="p-3.5 font-heading">Luxor Day Trip</th>
                  <th className="p-3.5 font-heading">Cairo Day Trip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5eff7] bg-white">
                <tr>
                  <th className="p-3.5 font-semibold text-ink">Total duration</th>
                  <td className="p-3.5 text-muted">~16 hours (drive ~4 h each way)</td>
                  <td className="p-3.5 text-muted">~18 hours (drive ~5.5–6 h each way)</td>
                </tr>
                <tr>
                  <th className="p-3.5 font-semibold text-ink">Key sights</th>
                  <td className="p-3.5 text-muted">Karnak Temple, Valley of the Kings, Hatshepsut</td>
                  <td className="p-3.5 text-muted">Great Pyramids of Giza, Sphinx, Egyptian Museum / GEM</td>
                </tr>
                <tr>
                  <th className="p-3.5 font-semibold text-ink">Sample price (Group / Small / Private)</th>
                  <td className="p-3.5 font-semibold text-ink">€65 / €90 / €140</td>
                  <td className="p-3.5 font-semibold text-ink">€70 / €95 / €150 (+€15 GEM)</td>
                </tr>
                <tr>
                  <th className="p-3.5 font-semibold text-ink">Resort pickup</th>
                  <td className="p-3.5 text-sea font-semibold">Free from all areas</td>
                  <td className="p-3.5 text-sea font-semibold">Free from all areas</td>
                </tr>
                <tr>
                  <th className="p-3.5 font-semibold text-ink">Best for</th>
                  <td className="p-3.5 text-muted">Deep temple architecture &amp; slightly easier day</td>
                  <td className="p-3.5 text-muted">First-timers dreaming of the Pyramids &amp; GEM</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {active.comparison === 'islands' && (
          <div className="overflow-x-auto rounded-[16px] border border-[#dce8f2]">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-ink text-white">
                <tr>
                  <th className="p-3.5 font-heading">Factor</th>
                  <th className="p-3.5 font-heading">Orange Bay</th>
                  <th className="p-3.5 font-heading">Paradise Island</th>
                  <th className="p-3.5 font-heading">Dolphin House</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5eff7] bg-white">
                <tr>
                  <th className="p-3.5 font-semibold text-ink">Beach time</th>
                  <td className="p-3.5 text-muted">~2 h sandy lagoon + water swings</td>
                  <td className="p-3.5 text-muted">~2 h quieter palm-shaded beach</td>
                  <td className="p-3.5 text-muted">Boat &amp; open reef day (no beach stop)</td>
                </tr>
                <tr>
                  <th className="p-3.5 font-semibold text-ink">Snorkelling</th>
                  <td className="p-3.5 text-muted">2 guided reef stops</td>
                  <td className="p-3.5 text-muted">1–2 sheltered reef stops</td>
                  <td className="p-3.5 text-muted">2 deeper coral reefs + wild dolphin lagoon</td>
                </tr>
                <tr>
                  <th className="p-3.5 font-semibold text-ink">Non-swimmers</th>
                  <td className="p-3.5 text-sea font-semibold">Great (shallow lagoon)</td>
                  <td className="p-3.5 text-sea font-semibold">Great (calm sandy entry)</td>
                  <td className="p-3.5 text-muted">Better for confident swimmers</td>
                </tr>
                <tr>
                  <th className="p-3.5 font-semibold text-ink">Wildlife note</th>
                  <td className="p-3.5 text-muted">Reef fish &amp; corals</td>
                  <td className="p-3.5 text-muted">Reef fish &amp; corals</td>
                  <td className="p-3.5 text-ink font-semibold">Wild dolphins — sightings not guaranteed</td>
                </tr>
                <tr>
                  <th className="p-3.5 font-semibold text-ink">Sample price (Adult / Child)</th>
                  <td className="p-3.5 font-semibold text-ink">€25 / €15</td>
                  <td className="p-3.5 font-semibold text-ink">€30 / €18</td>
                  <td className="p-3.5 font-semibold text-ink">€30 / €18</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <div>
          <h3 className="font-heading text-lg font-bold text-ink">Recommended excursions</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {recommended.map((trip) => {
              const fromPrice = getTripFromPrice(trip);
              const photo = trip.images[0] ? photos[trip.images[0].src] : undefined;
              return (
                <a
                  key={trip.slug}
                  href={`${basePath}${lang}/excursions/${trip.slug}/`}
                  className="group flex flex-col overflow-hidden rounded-[18px] border border-[#dce8f2] bg-mist/40 text-inherit no-underline transition hover:border-sea hover:bg-white"
                >
                  {photo && (
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={photo.src}
                        alt={localize(trip.title, lang).value}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-4">
                    <h4 className="font-heading text-base font-bold text-ink group-hover:text-sea">
                      {localize(trip.title, lang).value}
                    </h4>
                    <p className="mt-1.5 text-xs text-muted line-clamp-2">
                      {localize(trip.summary, lang).value}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <span className="font-heading text-lg font-extrabold text-ink">
                        {formatEur(fromPrice.amount, lang)}
                        <span className="ml-1 text-xs font-medium text-muted">
                          {fromPrice.type === 'per_group' ? '/ group' : '/ person'}
                        </span>
                      </span>
                      {showSampleBadge && (
                        <span className="rounded-full bg-sun px-2 py-0.5 text-[10px] font-bold uppercase text-ink">
                          Sample
                        </span>
                      )}
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-sea">
                      View details
                      <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
