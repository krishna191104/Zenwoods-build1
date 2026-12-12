# Zenwoods

Website for Zenwoods: customisable, made-to-order furniture for homes in Chennai.
There are no prices, cart or checkout. The only conversion is a WhatsApp enquiry.

**Stack:** Next.js 16 (App Router, TypeScript, Cache Components), Tailwind CSS 4,
Sanity (Studio embedded at `/studio`), Motion, GSAP (ScrollTrigger, SplitText), Lenis.
Deployed on Vercel.

**Status:** Phase 1 (foundations). The design system, layout shell, client store,
WhatsApp hand-off, CMS schemas and seed are built. Pages come next, starting with Home.
`/dev/components` shows every component, state and animation.

---

## Run it locally

Requires Node 20.9 or later.

```bash
npm install
cp .env.example .env.local   # optional: everything works without it
npm run dev
```

- Site: http://localhost:3000
- Components: http://localhost:3000/dev/components
- Studio: http://localhost:3000/studio (needs a Sanity project, see below)

Without `NEXT_PUBLIC_SANITY_PROJECT_ID` the site reads the local seed
(`sanity/seed/content.json`), so design work never waits on the CMS.

| Command                           | What it does                                                                        |
| --------------------------------- | ----------------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server (Turbopack)                                                              |
| `npm run build` / `npm start`     | Production build, then serve it                                                     |
| `npm run lint`                    | ESLint (Next core web vitals + TypeScript; blocks hex colours in class names)       |
| `npm run typecheck`               | `tsc --noEmit`                                                                      |
| `npm run format` / `format:check` | Prettier (with the Tailwind class sorter)                                           |
| `npm run seed:build`              | Build `sanity/seed/seed.ndjson` from the seed content                               |
| `npm run seed:import`             | Build the seed, then import it into the `production` dataset (replaces seeded docs) |

### Connect Sanity and open the Studio

1. Create a project at sanity.io/manage (or run `npx sanity init --env`), and put its id in
   `.env.local` as `NEXT_PUBLIC_SANITY_PROJECT_ID`.
2. In the project's API settings, add `http://localhost:3000` (and your Vercel URL) as a CORS origin
   with credentials.
3. `npx sanity login`, then `npm run seed:import` to load the 36 seed documents and their images.
4. Open http://localhost:3000/studio.

Content is cached with `"use cache"` and tagged `sanity`; a revalidation webhook arrives with the pages.

---

## Folder structure

```
src/
  app/
    layout.tsx                 fonts (next/font), metadata, <html lang="en-IN">
    globals.css                Tailwind theme mapped to the tokens (no default palette, no shadows)
    (site)/layout.tsx          site shell: header, <main>, footer, floating UI
    (site)/page.tsx            placeholder Home (next phase)
    (site)/dev/components/     component page (noindex)
    api/enquiry/route.ts       placeholder for the background email copy
    studio/[[...tool]]/        embedded Sanity Studio
  styles/
    tokens.css                 primitives + semantic colours, space, radius, motion
    typography.css             type-* utilities (mobile → tablet fluid → desktop)
    motion.css                 reveal, marquee, card hover, bag bump, stack
  components/
    ui/                        Button, CloseButton, AddButton, Toggle, Field, NavPill, Chip,
                               ArrowLink, Badge, FaqItem, EnquiryBag, Toaster, Photo
    cards/                     ProductCard, BlogCard, CollectionCard, ProcessStack
    overlay/                   Drawer, BottomSheet (+ SheetHeader), Modal, Panel, Scrim
    layout/                    Header, MenuDrawer, Footer, Wordmark, WhatsAppFab, ClientShell
    enquiry/                   EnquiryPanel, SavedPanel, EnquiryItem, EditChoices
    consent/                   CookieConsent (bar + preferences), Analytics (GA4)
    motion/                    RevealText, RevealImage, Marquee, SmoothScrollProvider
    sections/                  TrustBand
    icons/                     inline SVG icons from the Figma exports
  hooks/                       useReducedMotion, useMediaQuery, useHeaderScroll, useConsent,
                               usePieceActions, useInViewOnce, useMounted
  lib/
    tokens/motion.ts           motion tokens as a TS constant
    store/                     pieces (saved list = enquiry list), ui, toast (zustand)
    whatsapp.ts                message builder, wa.me links, email validation
    consent.ts                 cookie choice (12 months)
    gsap.ts                    lazy GSAP + plugins, loaded only where used
    content/                   typed content layer: Sanity, or the local seed
    sanity/                    client, image URLs
sanity/
  schemaTypes/                 documents + objects (SEO object everywhere, alt text required)
  seed/content.json            content extracted from Figma
sanity.config.ts, sanity.cli.ts
scripts/build-seed.ts          content.json → seed.ndjson
docs/phase-1/                  review screenshots
```

---

## Design tokens

Components use semantic names only; the lint rule rejects hex values in class names.

| CSS variable                                                              | Tailwind                                                      | Use                                                   |
| ------------------------------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------- |
| `--surface-page / raised / alt / media`                                   | `bg-surface-*`                                                | ivory page, panels, tinted blocks, photo placeholders |
| `--surface-inverse / accent / warm`                                       | `bg-surface-*`                                                | wine bands, olive, terracotta                         |
| `--text-heading / body / muted / accent / secondary / inverse / disabled` | `text-*`                                                      |                                                       |
| `--action-primary / -hover / secondary / disabled`                        | `bg-action-*`                                                 | buttons                                               |
| `--border-default / strong / focus / inverse`                             | `border-line`, `-line-strong`, `-line-focus`, `-line-inverse` |                                                       |
| `--feedback-error / success`                                              | `text-feedback-error` …                                       | error = zenwoods walnut/700                           |
| `--tint-wine / terracotta / olive`                                        | `bg-tint-*`                                                   | hover fills, chips                                    |
| `--radius-none 0 / sm 2 / card-sm 12 / card 16 / pill 999`                | `rounded-*`                                                   |                                                       |
| `--duration-fast 150 / base 240 / slow 400 / reveal 700`                  | `duration-*`                                                  |                                                       |
| `--ease-out`, `--ease-in-out`                                             | `ease-out`, `ease-in-out`                                     |                                                       |

Type: `type-wordmark, display, h1, h2, h3, title, quote, numeral, script, body, body-sm,
caption, label, button, nav`. Mobile sizes below 768px, interpolated between 768 and
1024, desktop sizes from 1024. `type-m-*` and `type-d-*` pin one size.

Motion: `src/lib/tokens/motion.ts`. Everything animates transform and opacity only.
Reduced motion removes movement and keeps fades and colour changes. Lenis runs on
desktop with a fine pointer only.

---

## Sample content to replace before launch

These come from the design and are placeholders:

- **WhatsApp / phone:** `+91 98765 43210` (`919876543210`): siteSettings and `NEXT_PUBLIC_WHATSAPP_NUMBER`.
- **Email:** `hello@zenwoods.in`.
- **Lead time:** "6–8 weeks" (product specs, process card 04).
- **Legal pages:** Privacy, Terms and Cookie Policy are template copy marked
  "Replace with text reviewed by your legal adviser before launch."
- **Drafted for the seed (not in Figma):** answers to 4 general FAQs and 2 post FAQs (marked
  `answerDraft` in `content.json`), and publish dates for 3 posts (`dateSample`).
- **Footer wordmark photos:** the 8 letter photos couldn't be exported from Figma. Product close-ups
  stand in until `public/images/wordmark/{z,e,n,w,o,o2,d,s}.jpg` are added (they're picked up automatically).
- **Arlo gallery 3–5:** hidden layers in Figma; not exported.
- **Only Arlo has options** (sizes, fabrics, finishes, specs). The other 11 products have a name,
  short line and photo only.
- **One testimonial** (the slider design shows "01 / 04").
- **GA4:** set `NEXT_PUBLIC_GA_ID`.
- **Email copy of an enquiry:** `/api/enquiry` accepts and discards; wire an email provider later.
