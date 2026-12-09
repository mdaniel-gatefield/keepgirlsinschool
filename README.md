# Girls’ Education Party: Keep Every Girl in School

One-page scrollytelling site built with Vite + React, GSAP (ScrollTrigger) and Lenis.

```bash
npm install
npm run dev
```

## Where things live

- `src/content/copy.js`: all copy (from the creative brief), translations, flag bearers, footer socials
- `src/sections/`: one file per section, in page order (`App.jsx`)
- `src/components/art/JourneyArt.jsx`: SVG props for the Hauwa & Jennifer journey
- `src/components/card/`: the citizen card (HTML/CSS, exported to PNG with html-to-image)
- `src/lib/analytics.js`: Supabase analytics (no-op until configured)

## Analytics setup

1. Create a Supabase project and run `supabase/schema.sql` in its SQL editor.
2. Copy `.env.example` to `.env` and fill in the project URL and anon key.

The site only ever inserts rows. Photos and signatures stay in the visitor’s browser.

## Pending content

- Flag bearers: fill `FLAG_BEARERS.people` with `{ name, role, photo, quote }`.
- Footer socials: add `href`s to `SOCIALS`.
- Yoruba, Hausa and Igbo translations in `KEEP_GIRLS` need review.
