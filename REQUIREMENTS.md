# Viora — Demo Website Requirements

| | |
|---|---|
| Project | Viora — Hurghada excursions website (client demo) |
| Version | 1.0 — 2026-12-05 |
| Owner | Fady (developer) |
| Status | Pre-contract. The demo is used to win the project. |
| Brand direction | **07 · Blue Monogram** (chosen by the client) |

---

## 1. Overview

Viora is a new excursions business in **Hurghada, Egypt**. It sells day trips to foreign tourists (mainly European and Russian-speaking) staying in Hurghada and nearby resorts: Red Sea boat and island trips, snorkelling, desert safaris, private boats, and day trips to Luxor and Cairo.

The site has three jobs, in this order:

1. **Be found on Google** by tourists searching before and during their holiday (SEO).
2. **Remove the fear of being scammed** outside the hotel (trust: clear prices, clear policies, real reviews later).
3. **Turn a visit into a booking in under 2 minutes** (conversion).

### 1.1 Goal of this demo
A fast, polished, clickable static website the client can open on his phone from a link. It must show him, with real-looking pages and working interactions, why this site will beat his competitors. Nothing is stored and no money moves.

### 1.2 Success criteria
- The client can browse trips, filter them, open a trip, calculate an exact price, and "book" (WhatsApp hand-off + demo confirmation) on a phone without help.
- Every page loads fast on mobile 4G (Lighthouse mobile ≥ 90 in all four categories).
- No broken links, no `href="#"`, no lorem ipsum, no contradicting prices.

---

## 2. Scope

### 2.1 In scope (demo)
- Static website, multilingual structure (EN complete; DE and RU partial, see §10).
- Trip catalogue, trip detail pages, price calculator, booking hand-off, Plan My Days, Help Me Decide, resort-area landing pages, FAQ, About, Contact, legal pages, 404.
- Sample content with **clearly marked sample prices**.
- An "Admin preview" page (browser-only, clearly labelled demo) to sell the future dashboard.
- Deployment to free static hosting with a shareable link.

### 2.2 Out of scope (demo)
- Real backend, database, user accounts, payments, emails.
- Real bookings or availability.
- Invented reviews, ratings, customer names, or statistics (e.g. "2,400+ guests"). **Never.**
- Final copywriting and final prices (client provides later).

### 2.3 Later phases (only if the client signs) — see §18
Headless CMS or custom admin, .NET booking API, booking references, email confirmations, payment gateway, Google reviews integration, analytics.

---

## 3. Audience

| Persona | Needs | Design implication |
|---|---|---|
| **Couple, 30s, Germany** — books on phone the night before | Clear price, free cancellation, German | Price + cancellation visible above the Book button; DE language |
| **Family of 4, UK** — 2 kids aged 5 and 9 | Child prices, safety, pickup from Makadi Bay | Child age bands + pickup supplement in calculator; "Family friendly" filter |
| **Russian-speaking group of 6** | Private boat, price per boat, WhatsApp | Per-boat pricing shown as total and per person; RU language; WhatsApp |
| **Solo traveller, Poland, budget** | Cheapest group option, no "minimum 2 people" surprise | Group tier first; minimum group size shown on card |
| **First-timer, undecided** | "What should I do with 5 days?" | Plan My Days + Help Me Decide |

---

## 4. Brand — Blue Monogram

### 4.1 Logo
- **Concept:** a bold letter **V** that holds the Red Sea inside it (light sky, deep blue water, white wave line), with a small sun above.
- **Wordmark:** `viora` — lowercase, **Commissioner 800**, letter-spacing `-0.02em`.
- **Tagline:** `RED SEA EXCURSIONS` — **Onest 600**, uppercase, letter-spacing `0.22em`.
- **Lockups:** horizontal (mark left, wordmark + tagline right), stacked (mark above wordmark), mark only.
- **Minimum sizes:** mark 24 px on screen; horizontal lockup 120 px wide. Below 24 px use the mark only.
- **Clear space:** at least the height of the sun (≈ 15% of the mark height) on every side.
- **Don't:** stretch, rotate, recolour the water, add shadows/glows, put the full-colour mark on busy photos (use the one-colour white version instead).

SVG sources are in **Appendix B** and in the `brand/` folder delivered with this file.

### 4.2 Colours

| Token | Hex | Use | Text on it |
|---|---|---|---|
| `--ink` Ink Navy | `#0B2545` | Primary, body text, dark sections, footer | White |
| `--sea` Sea Blue | `#1565C0` | Primary buttons, links, active states | White |
| `--sky` Sky | `#8FDDF0` | Light highlights, tags, selected chips | Ink Navy |
| `--sun` Sun | `#FFC233` | Accent, offers, secondary CTA, badges | Ink Navy |
| `--mist` Mist | `#F3F8FC` | Page background, alternating sections | Ink Navy |
| `--white` | `#FFFFFF` | Cards, surfaces | Ink Navy |
| `--muted` | `#46566B` | Secondary text on light backgrounds | — |
| Water gradient | `#1E88E5 → #0B3F8F` | Inside the logo only | — |

Rules:
- All text meets **WCAG AA** (4.5:1; 3:1 only for text ≥ 24 px).
- Never white or Sun-coloured text on Sky. Never Sea Blue text on Ink Navy.
- WhatsApp buttons may use WhatsApp green `#25D366` with Ink Navy text.

### 4.3 Typography (Google Fonts — all support Latin Extended + Cyrillic)

| Role | Font | Weights | Notes |
|---|---|---|---|
| Headings, wordmark | **Commissioner** | 600, 700, 800 | Tight letter-spacing on large sizes (`-0.02em`) |
| Body, UI | **Onest** | 400, 500, 600, 700 | Base 16 px (17–18 px on long text), line-height 1.6 |
| Arabic (social / future AR) | **Readex Pro** | 600, 700 | Not used on the site in the demo |

Type scale (desktop / mobile): H1 56/36, H2 40/28, H3 28/22, H4 20/18, body 16–18, small 14, caption 13.

### 4.4 UI style
- Corner radius: cards 20 px, buttons and chips 999 px (pill), inputs 12 px.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Shadows: one soft shadow for raised cards (`0 8px 24px rgba(11,37,69,.08)`). No heavy shadows.
- Icons: one stroke icon set (e.g. Lucide), 1.75 px stroke. **No emoji as icons.**
- Photos: real Red Sea / desert photography, bright and natural. No heavy gradient overlays — use a solid Ink Navy overlay at 40–55% only where text sits on a photo.

---

## 5. Sitemap and routes

All routes are prefixed by language: `/{lang}/…` with `lang ∈ {en, de, ru}`. `/` redirects to `/en/`.

| Page | Route (EN) | Notes |
|---|---|---|
| Home | `/en/` | |
| Excursions catalogue | `/en/excursions/` | Filters via query string (`?cat=sea&max=40`) |
| Category pages | `/en/excursions/sea-trips/`, `/desert-safaris/`, `/private-boats/`, `/day-trips/` | Same component, pre-filtered, own SEO text |
| Trip detail | `/en/excursions/{slug}/` | One page per trip |
| Resort-area pages | `/en/from/{area}/` — `el-gouna`, `makadi-bay`, `sahl-hasheesh`, `soma-bay`, `safaga` | Local SEO |
| Plan My Days | `/en/plan-my-days/` | |
| Help Me Decide | `/en/help-me-decide/` | |
| Booking (hand-off) | `/en/book/?trip={slug}&…` | Review + WhatsApp/email hand-off |
| Demo confirmation | `/en/book/confirmed/` | Clearly marked demo |
| FAQ | `/en/faq/` | |
| About | `/en/about/` | |
| Contact | `/en/contact/` | |
| Privacy / Terms / Cookies | `/en/privacy/`, `/en/terms/`, `/en/cookies/` | Real template text marked "draft — to be reviewed" |
| Admin preview | `/admin-preview/` | `noindex`, EN only, labelled DEMO |
| 404 | `/404.html` | Links back to catalogue + WhatsApp |

---

## 6. Page specifications

### 6.1 Global layout
- **Header:** horizontal logo · nav (Sea trips, Desert, Private boats, Day trips, Plan my days) · language switcher (EN/DE/RU) · "Book now" button. On mobile: logo + menu button + language; full-screen menu.
- **Sticky mobile bar** (< 768 px): left "From €XX · Free cancellation 24h", right "Book" button. Hidden on the booking page.
- **Floating WhatsApp button** (bottom-right, above the sticky bar on mobile), with `aria-label`.
- **Footer:** stacked logo, short about text, links (all categories, all resort areas, FAQ, About, Contact, legal pages), contact (WhatsApp, email, hours), social icons, "© 2026 Viora". Legal company details as placeholder `[COMPANY LEGAL NAME · LICENCE NO.]`.
- **Trust strip** (reused): Free hotel pickup in Hurghada · Free cancellation up to 24 h · Pay on pickup or online (later) · Guides in your language.

### 6.2 Home
1. **Hero:** full-width photo (sea), H1 "Hurghada excursions, booked in minutes.", subline, two CTAs ("Browse excursions", "Plan my days"), and a compact **search bar**: category · date · guests → goes to catalogue with filters.
2. **Price-range strip:** Sea trips from €X · Desert safaris from €X · Private boats from €X per boat · Day trips from €X. Values are computed from the trip data (min price per category) — never typed by hand, so they cannot contradict the cards.
3. **Category tiles** (4).
4. **Most popular trips** (6 cards).
5. **Why Viora** (6 trust items, from §6.1 trust strip + "Clear prices, no hidden fees", "Weather guarantee").
6. **Help Me Decide teaser** (3 scenario cards).
7. **Plan My Days teaser** (date inputs → button).
8. **Reviews placeholder:** a framed box: "Google reviews will appear here" + note for the client. No fake reviews.
9. **Resort areas** (5 links: "Excursions from Makadi Bay" …).
10. **FAQ preview** (5 questions) → link to FAQ.
11. **Final CTA band** (Ink Navy): "Questions? We reply on WhatsApp." + button.

### 6.3 Excursions catalogue
- Filters: category (multi), duration (≤ 4 h / half day / full day / overnight), price range slider, "Family friendly", "Private", "Includes lunch". Sort: popular, price low→high, price high→low, duration.
- Filters sync with the URL query string; result count shown; "Clear filters".
- Mobile: filters in a bottom sheet with an "Apply (N results)" button.
- **Trip card:** photo, category tag, title, 1-line summary, duration, "Pickup included", minimum group size if any, price "from €X / person" or "€X / boat (up to N)", **SAMPLE PRICE** badge, "View" button. Whole card is a link.
- Empty state with "Clear filters" and WhatsApp link.

### 6.4 Trip detail
1. Breadcrumb · title · rating placeholder (hidden in demo) · duration · category · language of guides.
2. Gallery (5 images, swipe on mobile, keyboard accessible lightbox).
3. **Booking panel** (sticky on desktop right column; on mobile it sits after the highlights and the sticky bar scrolls to it):
   - Tier switcher (if the trip has tiers) — e.g. Group / Small group / Private.
   - Option selector (if any) — e.g. Cairo: Egyptian Museum (Tahrir) vs Grand Egyptian Museum (+€X).
   - Date picker (today + 1 to + 90 days; past dates disabled).
   - Time slot (if the trip has slots, e.g. 9:00–13:00 / 13:00–17:00).
   - Guests: adults, children by age band (§7.2).
   - Pickup area select (§8.3).
   - **Live total** with a breakdown (adults × price, children × price, pickup supplement, total).
   - Cancellation line right above the button: "Free cancellation up to 24 h before. Weather guarantee for sea trips."
   - Primary "Book now" → booking page; secondary "Ask on WhatsApp" (pre-filled).
4. Highlights (4–6 bullets).
5. Itinerary (timeline with times).
6. Included / Not included (two lists).
7. Good to know: what to bring, pickup info, child policy, accessibility, weather.
8. FAQ for this trip (3–5).
9. Related trips (3).

### 6.5 Resort-area landing page (`/from/{area}/`)
- H1 "Excursions from Makadi Bay", intro (unique text per area), pickup supplement for this area stated clearly, typical pickup times, list of trips available with prices **including** this area's supplement, map embed (static image in demo), FAQ.

### 6.6 Plan My Days
- Inputs: arrival date, departure date (or number of nights), interests (sea, desert, history, relax), travelling with kids (yes/no), budget level.
- Output: a day-by-day plan (arrival and departure days left free), max one full-day trip per day, no two long day trips back-to-back, a "rest day" every 3–4 days.
- Each day: trip card with price; "Swap" (choose another trip) and "Remove".
- Summary: total for the group; "Send this plan on WhatsApp" (formatted message).
- Rules are deterministic and live in one pure function with unit tests.

### 6.7 Help Me Decide
Scenario cards, each opening a short explanation + 2–3 recommended trips:
- "The marina is closed today (wind)" → desert safari, city tour, semi-submarine is also affected → explain sea trips depend on port authority.
- "Travelling with small kids" → semi-submarine, glass-bottom boat, family safari.
- "I can't swim" → glass-bottom boat, semi-submarine, Orange Bay (beach).
- "Only one day for history" → Luxor vs Cairo comparison table.
- "Orange Bay vs Paradise Island vs Dolphin House" → comparison table.
- "Romantic / couples" → private boat, sunset safari.

### 6.8 Booking page (hand-off)
- Summary of the selection (editable: back to trip).
- Contact form: full name, hotel name, room (optional), WhatsApp number with country code, email, language of guide, notes. Client-side validation with clear messages.
- **Message preview** (live): the exact WhatsApp text that will be sent.
- Buttons: "Send via WhatsApp" (opens `https://wa.me/{number}?text=…`), "Send by email" (`mailto:` with the same text).
- "Complete demo booking" → `/book/confirmed/`.

### 6.9 Demo confirmation
- Large check icon, **"DEMO — no booking was made"** banner.
- Booking reference generated client-side (`VIO-` + date + 4 random chars).
- Summary, pickup time placeholder, what happens next (3 steps), "Add to calendar" (.ics download generated client-side), WhatsApp contact.
- Purpose: show the client what the real booking system will look like.

### 6.10 FAQ, About, Contact, Legal, 404
- **FAQ:** grouped (Booking & payment, Pickup, Cancellation & weather, Kids, Safety, Day trips). Accordion with `<details>`. JSON-LD FAQPage.
- **About:** placeholder story `[CLIENT STORY]`, values (clear prices, local team, respect for the sea — no captive-animal activities), team placeholder.
- **Contact:** WhatsApp, email, hours, contact form (mailto in demo), map image.
- **Legal:** draft templates, marked "Draft — to be reviewed by the client".
- **404:** friendly message, search links, WhatsApp.

### 6.11 Admin preview (sells the future dashboard)
- Banner: "DEMO — changes stay in this browser only."
- Table of trips (title, category, price, active toggle). Edit drawer: title, price, child price, tiers, active. Save writes to `localStorage`, and the catalogue/trip pages read overrides from `localStorage` so the client sees his change live.
- "Reset demo data" button. `noindex`, not linked from the main nav (link only in footer as "Admin preview (demo)").
- All `localStorage` access wrapped in `try/catch`.

---

## 7. Functional rules

### 7.1 Pricing
- Price types: `per_person` (adult + child prices) and `per_group` (total for up to `maxGuests`).
- For `per_group`, always show total **and** the per-person equivalent for a full group: "€120 per boat · up to 6 people (≈ €20 / person)".
- If guests > `maxGuests` for a `per_group` trip, show a clear message and suggest a second boat (price × 2).
- `minGuests`: if set (e.g. 2), the calculator charges at least `minGuests` adults and says so.
- All prices in EUR, integers, formatted per locale (`€25` / `25 €`). Display currency switcher is out of scope for the demo.
- All "from" prices are computed from data (lowest adult price across tiers).

### 7.2 Children (sample policy — client to confirm)
- 0–5 years: free (no seat on private transfers counted separately).
- 6–11 years: child price (per trip; default 60% of adult, rounded).
- 12+: adult.
- Child selector asks for each child's age (dropdown), not just a count.

### 7.3 Pickup supplements (sample — client to confirm)
Per **booking**, not per person:

| Area | Supplement |
|---|---|
| Hurghada (all hotels) | Free |
| El Gouna | €10 |
| Makadi Bay | €10 |
| Sahl Hasheesh | €10 |
| Soma Bay | €20 |
| Safaga | €20 |

Day trips to Luxor/Cairo include pickup from all areas.

### 7.4 Cancellation and weather (sample — client to confirm)
- Free cancellation up to 24 h before the start time.
- Sea trips: if the port authority closes the marina, free date change or full refund.

### 7.5 WhatsApp message format
```
Hello Viora, I'd like to book:
Trip: Orange Bay Island Trip (Group)
Date: Tue 16 Dec 2026
Guests: 2 adults, 1 child (age 9)
Pickup: Makadi Bay — Hotel: [hotel]
Total: €70 (sample)
Name: [name] · Guide language: German
Notes: [notes]
```
- Number from config: `PUBLIC_WHATSAPP_NUMBER` (placeholder `+20XXXXXXXXXX`).
- Text URL-encoded; works on mobile (app) and desktop (WhatsApp Web).

---

## 8. Sample content

All prices below are **samples** for the demo, based on the market range seen at competitors. Every price shown on the site carries a small "Sample price" badge (config flag `SHOW_SAMPLE_BADGE=true`).

### 8.1 Trips (12)

| # | Slug | Title | Category | Duration | Type | Sample price | Notes |
|---|---|---|---|---|---|---|---|
| 1 | `orange-bay-island-trip` | Orange Bay Island Trip | Sea | Full day (8:00–16:00) | per person | €25 adult / €15 child | Lunch, 2 snorkel stops, drinks |
| 2 | `paradise-island-trip` | Paradise Island Trip | Sea | Full day | per person | €30 / €18 | Beach day, lunch |
| 3 | `dolphin-house-snorkeling` | Dolphin House Snorkelling (wild dolphins) | Sea | Full day | per person | €30 / €18 | Sightings not guaranteed — say so |
| 4 | `glass-bottom-boat-private` | Private Glass-Bottom Boat | Private | 4 h, 2 slots | per group, max 6 | €80 / boat | Non-swimmer friendly |
| 5 | `private-speedboat` | Private Speedboat Charter | Private | 4 h, 2 slots | per group, max 6 | €120 / boat | Custom route |
| 6 | `semi-submarine` | Semi-Submarine | Sea | 3 h | per person | €25 / €15 | Family friendly |
| 7 | `super-safari` | Super Safari: Quad, Camel & Bedouin Dinner | Desert | 5 h (13:00–18:00) | per person | €25 / €15 | Show + dinner |
| 8 | `private-desert-4x4` | Private 4×4 Desert Tour | Private | 5 h | per group, max 4 | €90 / group | |
| 9 | `luxor-day-trip` | Luxor Day Trip | Day trip | ~16 h | per person, **tiers** | Group €65 · Small group €90 · Private €140 | Entrance + lunch + guide |
| 10 | `cairo-day-trip` | Cairo Day Trip: Pyramids & Museum | Day trip | ~18 h | per person, **tiers** + option | Bus €70 · Small group €95 · Private €150; GEM option +€15 | |
| 11 | `hurghada-city-tour` | Hurghada City Tour | Day trip | 3–4 h | per person, min 2 | €20 / €12 | |
| 12 | `beach-horse-riding` | Beach Horse Riding | Desert | 1–2 h | per person | €20 / €15 | Age 8+ |

**Excluded on purpose:** dolphin pools, baby-lion sessions, or any captive-animal activity.

### 8.2 Copy rules
- Short sentences, plain English (many readers are not native speakers).
- Never claim numbers that the client hasn't confirmed (years in business, guest counts, ratings).
- Placeholders in square brackets: `[CLIENT STORY]`, `[PHONE]`, `[COMPANY LEGAL NAME]`.

### 8.3 Images
- Free-licence photos (Unsplash / Pexels). Record each image's source and author in `docs/CREDITS.md`.
- Store as WebP/AVIF, sizes 400/800/1200/1600 widths via Astro `<Image>`/`<Picture>`.
- Every image has meaningful `alt` text.
- If a suitable photo isn't found: a neutral placeholder (Mist background, outline icon, label "Photo coming").

---

## 9. Data model (TypeScript)

```ts
type Lang = 'en' | 'de' | 'ru';
type Localized<T = string> = Partial<Record<Lang, T>> & { en: T };

type Category = 'sea' | 'desert' | 'private' | 'day-trip';

interface PriceRule {
  type: 'per_person' | 'per_group';
  adult?: number;          // per_person
  child?: number;          // per_person (6–11)
  group?: number;          // per_group total
  maxGuests?: number;      // per_group
  minGuests?: number;      // optional minimum
}

interface TripTier {
  id: string;              // 'group' | 'small-group' | 'private' …
  name: Localized;
  description: Localized;
  price: PriceRule;
}

interface TripOption {     // e.g. Grand Egyptian Museum
  id: string;
  name: Localized;
  supplementPerPerson: number;
}

interface Trip {
  slug: string;
  title: Localized;
  summary: Localized;
  description: Localized;
  category: Category;
  tags: ('family' | 'private' | 'lunch' | 'non-swimmers' | 'adventure' | 'history')[];
  durationHours: number;
  durationLabel: Localized;
  timeSlots?: { id: string; label: string }[];
  tiers: TripTier[];       // at least one
  options?: TripOption[];
  includesPickupAllAreas?: boolean;
  highlights: Localized<string[]>;
  itinerary: { time: string; text: Localized }[];
  included: Localized<string[]>;
  excluded: Localized<string[]>;
  goodToKnow: Localized<string[]>;
  faqs: { q: Localized; a: Localized }[];
  images: { src: string; alt: Localized; credit: string }[];
  popular: number;         // sort weight
  active: boolean;
  seo: { title: Localized; description: Localized };
}

interface PickupArea {
  slug: string;            // 'makadi-bay'
  name: Localized;
  supplementPerBooking: number;
  intro: Localized;
  typicalPickupNote: Localized;
}

interface Faq { group: string; q: Localized; a: Localized }
```

- Content lives in `src/content/` as JSON (or Astro content collections with Zod schemas mirroring these types).
- Pricing logic in `src/lib/pricing.ts` — pure functions, unit-tested (Vitest). Same for `plan-my-days.ts` and `whatsapp.ts`.
- Structure must allow swapping the JSON source for a CMS or a .NET API later without touching components.

---

## 10. Internationalisation

| Language | Demo coverage |
|---|---|
| EN | 100% |
| DE | Navigation, footer, home page, catalogue UI, 2 trips (Orange Bay, Super Safari), FAQ top 5 |
| RU | Same as DE |
| PL, IT, FR, NL | Not in demo; structure ready (add a JSON file + `Lang` value) |

- UI strings in `src/i18n/{lang}.json`; content via `Localized` fields.
- Missing translation → fall back to EN and show a small "Translation coming soon" note on that block.
- `<html lang>` set per page; `hreflang` alternates + `x-default` (EN) on every page.
- Language switcher keeps the user on the same page.
- Dates and numbers via `Intl` per locale.

---

## 11. SEO

- Unique `<title>` (≤ 60 chars) and meta description (≤ 155 chars) per page and language.
- Canonical URLs; `hreflang`; Open Graph + Twitter card (1200×630 image per trip, generated or default).
- JSON-LD: `TravelAgency` (site-wide), `TouristTrip` + `Offer` (trip pages), `FAQPage`, `BreadcrumbList`. **No `AggregateRating`** until real reviews exist.
- `sitemap.xml` (all languages), `robots.txt`. Admin preview and demo confirmation are `noindex`.
- Semantic headings (one H1 per page). Clean, readable slugs.
- Demo deployment must be `noindex` site-wide (meta + robots) so the demo never competes with the real site later. Flag: `PUBLIC_DEMO_NOINDEX=true`.

---

## 12. Performance

- Static output; JavaScript only for islands: filters, price calculator, gallery, Plan My Days, booking form, admin preview, language menu.
- Targets (Lighthouse mobile): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95. LCP < 2.5 s, CLS < 0.1, INP < 200 ms.
- Hero image preloaded with explicit width/height; other images lazy-loaded.
- Fonts: `font-display: swap`, only the listed weights, subset `latin,latin-ext,cyrillic`.

---

## 13. Accessibility

- WCAG 2.2 AA. Real `<button>`, `<a href>`, `<label>` + inputs. Visible focus ring (Sea Blue 2 px + offset).
- Keyboard: menus, filters bottom sheet, gallery lightbox, date picker, steppers all operable and trap focus correctly in dialogs; `Esc` closes.
- Touch targets ≥ 44 × 44 px.
- `aria-live="polite"` on the live total and result count.
- Icon-only buttons have `aria-label`. Decorative SVGs `aria-hidden="true"`.
- Respects `prefers-reduced-motion`.

---

## 14. Tech stack and structure

- **Astro** (static output) + **React** islands + **TypeScript** (strict) + **Tailwind CSS** (theme tokens from §4).
- Lint/format: ESLint + Prettier. Tests: **Vitest** for `src/lib/*`; Playwright smoke test (home → trip → calculator → booking → confirmation) optional.
- Package manager: pnpm. Node LTS.

```
/
├─ brand/                    # logo SVGs + BRAND.md
├─ docs/
│  ├─ REQUIREMENTS.md        # this file
│  └─ CREDITS.md             # photo credits
├─ public/                   # favicons, og images, robots.txt
├─ src/
│  ├─ components/            # Header, Footer, TripCard, Filters, PriceCalculator, …
│  ├─ islands/               # React interactive components
│  ├─ layouts/
│  ├─ pages/[lang]/…         # routes from §5
│  ├─ content/               # trips.json, areas.json, faqs.json
│  ├─ i18n/                  # en.json, de.json, ru.json
│  ├─ lib/                   # pricing.ts, planMyDays.ts, whatsapp.ts, i18n.ts, overrides.ts
│  └─ styles/
├─ tests/
├─ astro.config.mjs
└─ .github/workflows/deploy.yml
```

Config (`.env` / `PUBLIC_*`):
`PUBLIC_SITE_URL`, `PUBLIC_BASE_PATH`, `PUBLIC_WHATSAPP_NUMBER`, `PUBLIC_EMAIL`, `PUBLIC_DEMO_NOINDEX`, `SHOW_SAMPLE_BADGE`.

---

## 15. Deployment

Pick one (open question for Fady):

| Option | Cost | Repo | Notes |
|---|---|---|---|
| **GitHub Pages** (GitHub Actions) | Free | **Must be public** on a free plan | Set Astro `site` + `base` (`/repo-name/`); all internal links must respect `base` |
| **Cloudflare Pages** | Free | Private OK | Root path, preview URL per push, fast in Europe |
| **Netlify / Vercel** | Free tier | Private OK | Root path, preview URLs |

- Deploy from `main` only; production is updated by pushing/promoting `main`.
- The shareable demo link goes to the client. Keep `noindex` on.

---

## 16. Analytics
Not in the demo. Later: privacy-friendly analytics (e.g. Plausible / Cloudflare Web Analytics) + cookie banner only if a tracking tool needs consent.

---

## 17. Definition of done (demo)

- [ ] All routes in §5 exist in EN; DE/RU coverage per §10; no 404s from internal links (link checker passes).
- [ ] No `href="#"`, no lorem ipsum, no invented reviews/stats.
- [ ] Every displayed price comes from data and carries the sample badge; "from" prices match the cards.
- [ ] Calculator handles: per-person, per-group, max guests exceeded, min guests, child ages, pickup supplements, tiers, options.
- [ ] WhatsApp and email hand-off produce the format in §7.5.
- [ ] Plan My Days and pricing unit tests pass.
- [ ] Admin preview edits appear on catalogue and trip pages in the same browser; reset works.
- [ ] Lighthouse mobile targets in §12 met on Home, Catalogue and one Trip page.
- [ ] Keyboard-only walkthrough of the booking flow works.
- [ ] Tested on: iPhone Safari, Android Chrome, desktop Chrome/Firefox/Safari, widths 360–1440 px.
- [ ] Deployed; link opens on a phone.

---

## 18. Phases

| Phase | Content | Status |
|---|---|---|
| 0 | Competitor analysis, brand directions, logo chosen | Done |
| 1 | This requirements file | Done |
| 2 | Build the demo (this document) | Next |
| 3 | Deploy, send link, collect client feedback | — |
| 4 *(if signed)* | Real content, photos, translations; CMS or custom admin; Google reviews | — |
| 5 *(if signed)* | .NET booking API: availability, booking references, email/WhatsApp confirmations, admin dashboard, lead tracking | — |
| 6 *(if signed)* | Online payment (Egypt-compatible gateway, e.g. Paymob / Kashier / PayPal — to verify), "reserve now, pay on pickup" kept as an option | — |

---

## 19. Open questions

1. Hosting: GitHub Pages (public repo) or Cloudflare Pages/Netlify (private repo)?
2. Client's real trip list, prices, child policy, pickup supplements, cancellation policy.
3. WhatsApp number, email, working hours.
4. Company legal name, tourism licence number, address (for footer and legal pages).
5. Languages for launch beyond EN (DE, RU, PL, IT …)?
6. Real photos/videos from the client's trips.
7. Will the client edit content himself (→ CMS/admin) and does he want online payment (→ needs company documents for a gateway)?
8. Domain name.

---

## Appendix A — Competitor insights to act on

| Competitor weakness seen | What Viora does |
|---|---|
| Prices contradict each other on the same page | All prices computed from one data source |
| "Small fee" for pickup outside Hurghada | Exact supplement per area, shown in the total |
| Per-boat prices shown as "/person" | `per_group` type with total + per-person equivalent |
| Child prices hidden | Age bands in the calculator and on every trip |
| Cancellation unclear or 48–72 h | 24 h free cancellation next to the Book button |
| 2–3 languages, or mixed languages on one page | Clean per-language routes, no mixing, fallback note |
| Zero or unconvincing reviews | Placeholder now; real Google reviews later — never fake |
| Long unfiltered catalogue, forced login | Filters + sort, no login anywhere |
| Dead footer links | Every link resolves; link checker in CI |
| Captive-animal activities | Not offered; wild-dolphin trips only |
| Booking ends in an unstructured WhatsApp chat | Structured message + demo booking reference |

## Appendix B — Logo SVG sources

**Full colour mark** — `brand/viora-mark.svg`
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Viora">
  <defs>
    <clipPath id="vClip"><path d="M10 16 H37 L50 54 L63 16 H90 L57 90 H43 Z"/></clipPath>
    <linearGradient id="vWater" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1E88E5"/><stop offset="1" stop-color="#0B3F8F"/>
    </linearGradient>
  </defs>
  <circle cx="50" cy="12" r="7" fill="#FFC233"/>
  <g clip-path="url(#vClip)">
    <rect width="100" height="100" fill="#8FDDF0"/>
    <path d="M0 50 Q8 44 16 50 T32 50 T48 50 T64 50 T80 50 T96 50 T112 50 V100 H0 Z" fill="url(#vWater)"/>
    <path d="M0 50 Q8 44 16 50 T32 50 T48 50 T64 50 T80 50 T96 50 T112 50" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>
    <path d="M0 68 Q8 63 16 68 T32 68 T48 68 T64 68 T80 68 T96 68 T112 68" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>
  </g>
</svg>
```

**One-colour (white) mark** — `brand/viora-mark-mono-white.svg` (on Ink Navy or photos)
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Viora">
  <circle cx="50" cy="12" r="7" fill="#FFFFFF"/>
  <path d="M10 16 H37 L50 54 L63 16 H90 L57 90 H43 Z" fill="#FFFFFF"/>
  <path d="M14 50 Q22 44 30 50 T46 50 T62 50 T78 50 T94 50" fill="none" stroke="#0B2545" stroke-width="3.5"/>
</svg>
```
Note: the white mark's wave line is drawn in Ink Navy so it reads as a cut-out on Ink Navy backgrounds. On a photo, use the mark inside an Ink Navy circle (avatar style) or convert the wave to a true cut-out (mask) during the build.

**Horizontal lockup** — `brand/viora-logo-horizontal.svg` uses live text (Commissioner / Onest). For production, convert the text to outlines (paths) so it renders without the fonts installed.

**Favicon set** (to generate during the build): 16, 32, 48 (ICO), 180 (apple-touch), 192/512 (PWA) — mark only, on Mist or transparent.
