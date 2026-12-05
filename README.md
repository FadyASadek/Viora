# Viora — Red Sea Excursions (Demo)

Interactive pre-contract static demo website for **Viora**, a Hurghada excursions business built with **Astro 5**, **React 19** islands, **TypeScript**, and **Tailwind CSS v4** following [REQUIREMENTS.md](./REQUIREMENTS.md).

## Scripts

```bash
pnpm install
pnpm dev           # Local dev server
pnpm build         # Static build to dist/
pnpm preview       # Preview dist/ locally
pnpm check         # Astro & TypeScript check
pnpm lint          # ESLint + jsx-a11y
pnpm test          # Vitest unit tests
pnpm verify:links  # Check internal links, H1 counts, and content rules in dist/
```

## Configuration

Copy `.env.example` to `.env` to override defaults:

- `PUBLIC_SITE_URL` — Canonical site origin
- `PUBLIC_BASE_PATH` — Base path (`/` for root hosting, `/Viora/` for GitHub Pages)
- `PUBLIC_WHATSAPP_NUMBER` — WhatsApp number (placeholder `+20XXXXXXXXXX` in demo)
- `PUBLIC_EMAIL` — Contact and booking hand-off email
- `PUBLIC_DEMO_NOINDEX` — Keeps `noindex` and `Disallow: /` active on demo deployments (`true`)
- `SHOW_SAMPLE_BADGE` / `PUBLIC_SHOW_SAMPLE_BADGE` — Shows `Sample price` badges (`true`)

## Photo Credits

All photographs are licensed from Wikimedia Commons and credited in [docs/CREDITS.md](./docs/CREDITS.md).
