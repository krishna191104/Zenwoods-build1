/**
 * Builds sanity/seed/seed.ndjson from sanity/seed/content.json (the content
 * extracted from the Figma designs), ready for:
 *
 *   npm run seed:import   (runs this, then `sanity dataset import`)
 *
 * Images are attached with `_sanityAsset: "image@file://…"`, so the import
 * uploads them from public/. Images not on disk are skipped (and reported).
 * Documents use stable ids, so re-importing with --replace updates in place.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "..");
const content = JSON.parse(fs.readFileSync(path.join(root, "sanity/seed/content.json"), "utf8"));
const out = path.join(root, "sanity/seed/seed.ndjson");
const missing: string[] = [];

type Doc = Record<string, unknown> & { _id: string; _type: string };
type SeedImage = { file: string; alt: string } | null | undefined;

const key = (...parts: unknown[]) =>
  createHash("sha1").update(parts.map(String).join("|")).digest("hex").slice(0, 12);
const slug = (current: string) => ({ _type: "slug", current });
const ref = (id: string, k?: string) => ({
  _type: "reference",
  _ref: id,
  ...(k ? { _key: k } : {}),
});

function image(i: SeedImage, k?: string) {
  if (!i?.file) return undefined;
  const abs = path.join(root, "public", i.file);
  if (!fs.existsSync(abs)) {
    missing.push(i.file);
    return undefined;
  }
  return {
    _type: "imageWithAlt",
    ...(k ? { _key: k } : {}),
    alt: i.alt,
    _sanityAsset: `image@file://${abs}`,
  };
}

const span = (text: string, k: string) => ({ _type: "span", _key: k, text, marks: [] });
const block = (text: string, style: string, k: string, list?: "bullet" | "number") => ({
  _type: "block",
  _key: k,
  style,
  markDefs: [],
  children: [span(text, `${k}s`)],
  ...(list ? { listItem: list, level: 1 } : {}),
});

type SeedBlock = {
  type: string;
  text?: string;
  items?: string[];
  heading?: string;
  buttonLabel?: string;
  image?: SeedImage;
  caption?: string;
};

/** content.json body blocks → Portable Text. */
function portableText(body: SeedBlock[] | null | undefined, scope: string) {
  if (!body) return undefined;
  const blocks: unknown[] = [];
  body.forEach((b, i) => {
    const k = key(scope, i);
    switch (b.type) {
      case "lede":
        blocks.push(block(b.text ?? "", "lede", k));
        break;
      case "h2":
      case "h3":
        blocks.push(block(b.text ?? "", b.type, k));
        break;
      case "p":
        blocks.push(block(b.text ?? "", "normal", k));
        break;
      case "ul":
      case "ol":
        (b.items ?? []).forEach((item, j) =>
          blocks.push(
            block(item, "normal", key(scope, i, j), b.type === "ul" ? "bullet" : "number"),
          ),
        );
        break;
      case "image": {
        const img = image(b.image, k);
        if (img) blocks.push({ ...img, ...(b.caption ? { caption: b.caption } : {}) });
        break;
      }
      case "cta":
      case "callout":
        blocks.push({
          _type: "ctaBlock",
          _key: k,
          heading: b.heading,
          text: b.text,
          buttonLabel: b.buttonLabel,
        });
        break;
      default:
        throw new Error(`Unknown block type "${b.type}" in ${scope}`);
    }
  });
  return blocks;
}

const docs: Doc[] = [];
const s = content.siteSettings;

// Site settings (singleton)
docs.push({
  _id: "siteSettings",
  _type: "siteSettings",
  siteName: s.siteName,
  whatsappNumber: s.whatsappNumber,
  email: s.email,
  serviceArea: s.serviceArea,
  tagline: s.tagline,
  footerStatement: s.footer.statement,
  copyright: s.footer.copyright,
  trustBand: s.trustBand,
  defaultSeo: {
    _type: "seo",
    title: "Custom Furniture in Chennai, Made to Order | Zenwoods",
    description:
      "Customisable wooden furniture made to order for homes in Chennai. Choose the size, fabric and finish, then enquire on WhatsApp.",
    ogImage: image({
      file: "/og-default.jpg",
      alt: "Zenwoods: customisable furniture, made to order in Chennai",
    }),
  },
});

// FAQs: general ones, plus per-post ones. Product FAQs reuse general FAQs by question.
const faqIdByQuestion = new Map<string, string>();
type SeedFaq = { question: string; answer: string | null; order?: number };
content.faqs.forEach((f: SeedFaq, i: number) => {
  const id = `faq-general-${i + 1}`;
  faqIdByQuestion.set(f.question, id);
  docs.push({
    _id: id,
    _type: "faq",
    question: f.question,
    answer: f.answer ?? "",
    scope: "general",
    order: f.order ?? i + 1,
  });
});
function faqRefs(faqs: SeedFaq[] | null | undefined, scope: string) {
  if (!faqs?.length) return undefined;
  return faqs.map((f, i) => {
    let id = faqIdByQuestion.get(f.question);
    if (!id) {
      id = `faq-${scope}-${i + 1}`;
      faqIdByQuestion.set(f.question, id);
      docs.push({
        _id: id,
        _type: "faq",
        question: f.question,
        answer: f.answer ?? "",
        scope: "post",
        order: i + 1,
      });
    }
    return ref(id, key(scope, "faq", i));
  });
}

// Categories
content.categories.forEach(
  (c: { slug: string; name: string; mobileTabLabel?: string; image: SeedImage }, i: number) =>
    docs.push({
      _id: `category-${c.slug}`,
      _type: "category",
      name: c.name,
      slug: slug(c.slug),
      shortLabel: c.mobileTabLabel?.split(" · ")[0],
      image: image(c.image),
      order: i + 1,
    }),
);

// Products
type SeedSwatch = { name: string; hex: string; default?: boolean };
for (const p of content.products) {
  const gallery = [p.cardImage, ...(p.gallery ?? [])]
    .filter(
      (g: SeedImage, i: number, all: SeedImage[]) =>
        g && all.findIndex((x) => x?.file === g.file) === i,
    )
    .map((g: SeedImage, i: number) => image(g, key(p.slug, "g", i)))
    .filter(Boolean);
  const swatches = (list: SeedSwatch[] | null, kind: string) =>
    list?.map((o, i) => ({
      _type: "swatchOption",
      _key: key(p.slug, kind, i),
      name: o.name,
      swatch: o.hex.toUpperCase(),
      isDefault: Boolean(o.default),
    }));
  docs.push({
    _id: `product-${p.slug}`,
    _type: "product",
    name: p.name,
    slug: slug(p.slug),
    category: ref(`category-${p.category}`),
    shortLine: p.subtitle,
    displayName: p.pageTitle ?? undefined,
    typeLabel: p.pageSubtitle ?? undefined,
    eyebrow: p.eyebrow ?? undefined,
    description: p.description ?? undefined,
    gallery,
    detailPanels: p.detailsSection?.panels?.map(
      (d: { caption: string; image: SeedImage }, i: number) => ({
        _type: "detailPanel",
        _key: key(p.slug, "detail", i),
        caption: d.caption,
        image: image(d.image),
      }),
    ),
    sizeOptions: p.sizeOptions?.map(
      (o: { label: string; dimensions?: string | null; default?: boolean }, i: number) => ({
        _type: "sizeOption",
        _key: key(p.slug, "size", i),
        label: o.label,
        dimensions: o.dimensions ?? undefined,
        isCustom: /custom/i.test(o.label),
        isDefault: Boolean(o.default),
      }),
    ),
    fabricOptions: swatches(p.fabricOptions, "fabric"),
    finishOptions: swatches(p.finishOptions, "finish"),
    specs: p.specs?.map((r: { label: string; value: string }, i: number) => ({
      _type: "specRow",
      _key: key(p.slug, "spec", i),
      ...r,
    })),
    leadTime: p.leadTime ?? undefined,
    pairsWith: p.pairsWith?.map((s: string, i: number) =>
      ref(`product-${s}`, key(p.slug, "pair", i)),
    ),
    faqs: faqRefs(p.faqs, p.slug),
    order: p.order,
  });
}

// Posts
for (const p of content.posts) {
  docs.push({
    _id: `post-${p.slug}`,
    _type: "post",
    title: p.title,
    slug: slug(p.slug),
    category: p.category,
    excerpt: p.excerpt,
    hero: image(p.heroImagePostPage ?? p.heroImage),
    readTime: p.readTime ? `${String(p.readTime).replace(/ read$/, "")} read` : undefined,
    featured: Boolean(p.featured),
    body: portableText(p.body, p.slug),
    keyTakeaways: p.keyTakeaways ?? undefined,
    faqs: faqRefs(p.faqs, p.slug),
    piecesMentioned: p.piecesMentioned?.map((s: string, i: number) =>
      ref(`product-${s}`, key(p.slug, "piece", i)),
    ),
    author: { _type: "author", name: p.author ?? "The Zenwoods team" },
    publishedAt: p.date ?? undefined,
    updatedAt: p.updated ?? undefined,
  });
}

// Testimonials
content.testimonials.forEach(
  (
    t: {
      quote: string;
      name: string;
      location?: string;
      piece?: string;
      pieceSlug?: string;
      rating?: number;
      image: SeedImage;
      avatar: SeedImage;
    },
    i: number,
  ) =>
    docs.push({
      _id: `testimonial-${i + 1}`,
      _type: "testimonial",
      quote: t.quote,
      name: t.name,
      location: t.location,
      pieceLabel: t.piece,
      product: t.pieceSlug ? ref(`product-${t.pieceSlug}`) : undefined,
      rating: t.rating,
      image: image(t.image),
      avatar: image(t.avatar ? { ...t.avatar, alt: `${t.name}` } : null),
      order: i + 1,
    }),
);

// Legal pages
for (const l of content.legalPages) {
  docs.push({
    _id: `legal-${l.slug}`,
    _type: "legalPage",
    title: l.title,
    slug: slug(l.slug),
    lastUpdated: l.lastUpdated,
    body: portableText(l.body, l.slug),
  });
}

// Drop undefined fields so the import stays clean.
const clean = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(clean)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.entries(v)
            .filter(([, x]) => x !== undefined)
            .map(([k, x]) => [k, clean(x)]),
        )
      : v;

fs.writeFileSync(out, docs.map((d) => JSON.stringify(clean(d))).join("\n") + "\n");
const counts = docs.reduce<Record<string, number>>(
  (a, d) => ((a[d._type] = (a[d._type] ?? 0) + 1), a),
  {},
);
console.log(`Wrote ${docs.length} documents to ${path.relative(root, out)}`, counts);
if (missing.length)
  console.warn(
    `Skipped ${missing.length} images not on disk:\n  ${[...new Set(missing)].join("\n  ")}`,
  );
