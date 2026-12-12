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

Content is cached with `"use cache"` and tagged `sanity`. The webhook in
[Launch checklist](#launch-checklist) refreshes pages as soon as you publish; without it, pages
refresh within the hour.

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

## Launch checklist

Work through these in order. Steps marked **(you)** need your accounts.

1. **Push to GitHub (you).** With GitHub Desktop, as for every phase.
2. **Import into Vercel (you).** vercel.com → Add New → Project → pick `Zenwoods-build1`.
   Framework is detected as Next.js; keep the defaults.
3. **Environment variables (you).** Vercel → Project → Settings → Environment Variables,
   for Production (and Preview if you like):

   | Name                             | Value                                                                                                       |
   | -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
   | `NEXT_PUBLIC_SANITY_PROJECT_ID`  | `e952z0ya`                                                                                                  |
   | `NEXT_PUBLIC_SANITY_DATASET`     | `production`                                                                                                |
   | `NEXT_PUBLIC_SANITY_API_VERSION` | `2026-12-01`                                                                                                |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER`    | `918610769277`                                                                                              |
   | `NEXT_PUBLIC_SITE_URL`           | your domain, e.g. `https://zenwoods.in` (until the domain is connected, the `https://….vercel.app` address) |
   | `NEXT_PUBLIC_GA_ID`              | your GA4 Measurement ID (`G-…`), when you have one                                                          |
   | `SANITY_REVALIDATE_SECRET`       | any long random string (keep a copy for step 6)                                                             |

   Redeploy after changing them (Deployments → ⋯ → Redeploy).

4. **Domain (you).** Vercel → Project → Settings → Domains → add the domain, then add the DNS
   records Vercel shows at your domain registrar. Add both `zenwoods.in` and `www.zenwoods.in`
   and let Vercel redirect one to the other. Then set `NEXT_PUBLIC_SITE_URL` to it and redeploy.
5. **Sanity CORS (you).** sanity.io/manage → project → API → CORS origins → add the live domain and
   the `.vercel.app` address, with "Allow credentials", so `/studio` works on the live site.
6. **Sanity webhook (you).** sanity.io/manage → API → Webhooks → Create:
   URL `https://<your domain>/api/revalidate`, dataset `production`, trigger on create, update and
   delete, HTTP method POST, Secret = the `SANITY_REVALIDATE_SECRET` value. Publishing in the Studio
   then refreshes the site within seconds.
7. **Google Analytics (you).** analytics.google.com → Admin → Create property → Web data stream for
   your domain → copy the Measurement ID into `NEXT_PUBLIC_GA_ID`. It only loads after a visitor
   accepts analytics cookies.
8. **Google Search Console (you).** search.google.com/search-console → add the domain → verify with
   the DNS record it gives you → Sitemaps → submit `sitemap.xml`.
9. **Test on real phones (you).** iPhone Safari and an Android Chrome: menu, filters, product
   options, "Enquire on WhatsApp" (it must open the WhatsApp app with the message filled in),
   cookie bar, and a share of a product link in WhatsApp (the preview card should show).
10. **Before you announce it:** replace the placeholder content listed below.

### What the code does for search and sharing

- `/sitemap.xml`: home, collections, every product, about, blogs and every post.
- `/robots.txt`: open on the Vercel production deployment only. Preview deployments and local
  runs answer "disallow" and every page carries `noindex`, so test copies never appear in Google.
- Canonical links on every page, from `NEXT_PUBLIC_SITE_URL`.
- Share images: each product and post gets a branded 1200×630 card (wine for products, olive for
  posts, from the templates in `public/og`), drawn by `src/lib/og.tsx` with the brand fonts in
  `assets/fonts`. Other pages use `public/og-default.jpg`.
- Structured data: Organization and WebSite (home), Product and BreadcrumbList (products),
  BlogPosting and BreadcrumbList (posts), FAQPage wherever FAQs are shown. Product pages have no
  price, so Google won't show product rich results; that is expected for made-to-order pieces.

### Lighthouse (local production build, phase 5)

| Page         | Mobile perf | Desktop perf | Accessibility | Best practices | SEO |
| ------------ | ----------- | ------------ | ------------- | -------------- | --- |
| Home         | 86          | 100          | 100           | 96             | 100 |
| Collections  | 92          | –            | 100           | 96             | 100 |
| Arlo product | 91          | 100          | 100           | 96             | 100 |
| About        | 87          | 100          | 100           | 96             | 100 |
| Blogs        | 91          | –            | 100           | 96             | 100 |
| Blog post    | 95          | –            | 100           | 96             | 100 |

Mobile is Lighthouse's slow-4G phone simulation. Best practices loses 4 points on every page
because the Cookie Policy link (cookie bar and footer) points to a page that isn't built yet.
Real-visitor numbers: turn on Vercel → Speed Insights after launch.

**Colour contrast:** terracotta and olive text/backgrounds were 4.4:1 against ivory, just under
the 4.5:1 minimum. Two slightly darker shades were added (`--zw-walnut-600` `#a44d2a`,
`--zw-olive-600` `#696839`, see `src/styles/tokens.css`) and used for accent text and the olive
and terracotta panels. The Figma colours are unchanged; to go back, point the semantic tokens at
the `-500` shades again.

## WhatsApp number

`+91 86107 69277` (`918610769277`): set in siteSettings in Sanity, with `NEXT_PUBLIC_WHATSAPP_NUMBER` and the code fallback as backups.

## Product data still to add

Only the Arlo sofa has full product data in the design (options, specs, detail photos,
pairs-with, FAQs). The other 11 product pages show their card photo, a note asking the visitor
to describe what they need, and fall back to related pieces and the general FAQs. Add their
size/fabric/finish options, specs, gallery and detail photos in Sanity. The Wood finish and
Width filters only match pieces that have finish options and sized dimensions.

## Blogs, About and 404 (phase 4)

- **Only one post has an article.** "How to measure your room for a custom sofa" has its full body,
  key takeaways, FAQs and "Pieces mentioned". The other 6 posts show their excerpt as the lede and a
  WhatsApp box until their body is written in Sanity.
- **Related posts** ("More from our blogs") use the editor's picks from the seed, then fill up from the
  same category and the newest posts. Sanity has no related-posts field yet, so it fills automatically there.
- **Tags** on the post page come from the seed; in Sanity they fall back to the post's category.
- **Rich text:** bold, italics and links in a Sanity post body are shown as plain text for now (the
  designs only use plain paragraphs).
- **"Load more articles"** appears only when a topic has more than 6 posts, so it is hidden with the
  current 6.
- **About page photos** are the Figma originals (workshop cover, step 3, "Then"); steps 1, 2 and 4
  and "Now" reuse process and blog photos. Swap in real workshop and customer photos
  in `src/lib/content/about.ts`. The story paragraphs are shown at every size (Figma shows them on
  mobile only).
- **About and Blogs listing copy** is fixed in code (`src/lib/content/about.ts`, `content.json` → `blog`),
  not in Sanity yet.
- **404 status for missing posts and products:** an unknown `/blogs/…` or `/collections/…` slug shows the
  404 page with `noindex`, but the HTTP status is 200 because the page streams (a Next.js
  Cache Components behaviour). Unknown top-level URLs return a real 404.

## Sample content to replace before launch

These come from the design and are placeholders:

- **Email:** `hello@zenwoods.in`.
- **Lead time:** "6–8 weeks" (product specs, process card 04).
- **Drafted for the seed (not in Figma):** answers to 4 general FAQs and 2 post FAQs (marked
  `answerDraft` in `content.json`), and publish dates for 3 posts (`dateSample`).
- **Only Arlo has options** (sizes, fabrics, finishes, specs). The other 11 products have a name,
  short line and photo only.
- **Testimonials 2–5 are dummies** (Karthik S., Meera & Rohan, Farah K., Vikram P.). Their room
  photos and avatars were generated with Figma AI and are on the Figma page "Generated · Testimonials".
  Replace them with real reviews and photos before launch.
- **GA4:** set `NEXT_PUBLIC_GA_ID`.
- **Email copy of an enquiry:** `/api/enquiry` accepts and discards; wire an email provider later.
- **Legal pages are not built.** The footer links (Privacy Policy, Terms of Service, Cookie Policy)
  and the cookie bar's "Cookie Policy" link lead to the 404 page. Their template text is in
  `content.json` → `legalPages`; they need text reviewed by a legal adviser before launch.
- **Photo sizes.** The seed photos are the original source images from Figma (960–1536px on the
  long side, JPEG quality 82). Figma can't add detail beyond its originals: a 4× export only
  upscales them. For sharper photos on large screens, upload full-size photos (2000px+) in Sanity.
