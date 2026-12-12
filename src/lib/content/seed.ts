import "server-only";
import fs from "node:fs";
import path from "node:path";
import raw from "../../../sanity/seed/content.json";
import { FALLBACK_WHATSAPP_NUMBER } from "@/lib/whatsapp";
import type {
  Category,
  Faq,
  ImageRef,
  Post,
  PostBlock,
  PostDetail,
  Product,
  SiteSettings,
  Testimonial,
} from "./types";

/**
 * Local fallback content: the seed extracted from the Figma designs
 * (sanity/seed/content.json). Used when Sanity isn't configured, so the site
 * and /dev/components work out of the box. Images that haven't been exported
 * yet resolve to null and render as placeholders.
 */
type SeedImage = { file: string; alt: string } | null | undefined;
type SeedJson = typeof raw;

const seed = raw as SeedJson;

function img(i: SeedImage): ImageRef | null {
  if (!i?.file) return null;
  const onDisk = path.join(process.cwd(), "public", i.file);
  return fs.existsSync(onDisk) ? { src: i.file, alt: i.alt } : null;
}

export function seedSiteSettings(): SiteSettings {
  const s = seed.siteSettings;
  return {
    siteName: s.siteName,
    whatsappNumber:
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || s.whatsappNumber || FALLBACK_WHATSAPP_NUMBER,
    email: s.email,
    serviceArea: s.serviceArea,
    tagline: s.tagline,
    footerStatement: s.footer.statement,
    copyright: s.footer.copyright,
    trustBand: s.trustBand,
    socials: [],
  };
}

export function seedCategories(): Category[] {
  return seed.categories.map((c) => ({
    id: c.slug,
    slug: c.slug,
    name: c.name,
    shortLabel: c.mobileTabLabel?.split(" · ")[0],
    image: img(c.image),
  }));
}

export function seedProducts(): Product[] {
  return [...seed.products]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((p) => {
      const x = p as typeof p & {
        pageTitle?: string | null;
        pageSubtitle?: string | null;
        eyebrow?: string | null;
        detailsSection?: { panels?: { caption: string; image: SeedImage }[] } | null;
        pairsWith?: string[] | null;
        faqs?: { question: string; answer?: string | null }[] | null;
      };
      const card = img(p.cardImage);
      const gallery = ((p as { gallery?: SeedImage[] }).gallery ?? [])
        .map(img)
        .filter(Boolean) as ImageRef[];
      const sizes = (p.sizeOptions ?? []) as { label: string; dimensions?: string | null }[];
      const fabrics = (p.fabricOptions ?? []) as { name: string; hex: string; default?: boolean }[];
      const finishes = (p.finishOptions ?? []) as {
        name: string;
        hex: string;
        default?: boolean;
      }[];
      return {
        id: p.slug,
        slug: p.slug,
        name: p.name,
        shortLine: p.subtitle,
        categorySlug: p.category,
        description: p.description ?? undefined,
        gallery: card ? [card, ...gallery.filter((g) => g.src !== card.src)] : gallery,
        sizeOptions: sizes.map((s) => ({
          label: s.label,
          dimensions: s.dimensions ?? undefined,
          isCustom: /custom/i.test(s.label),
          isDefault: Boolean((s as { default?: boolean }).default),
        })),
        fabricOptions: fabrics.map((f) => ({ name: f.name, swatch: f.hex, isDefault: f.default })),
        finishOptions: finishes.map((f) => ({ name: f.name, swatch: f.hex, isDefault: f.default })),
        specs: (p.specs ?? []) as { label: string; value: string }[],
        leadTime: p.leadTime ?? undefined,
        displayName: x.pageTitle ?? undefined,
        typeLabel: x.pageSubtitle ?? undefined,
        eyebrow: x.eyebrow ?? undefined,
        detailPanels: (x.detailsSection?.panels ?? []).map((d) => ({
          caption: d.caption,
          image: img(d.image),
        })),
        pairsWith: x.pairsWith ?? [],
        faqs: (x.faqs ?? []).map((f, i) => ({
          id: `${p.slug}-faq-${i + 1}`,
          question: f.question,
          answer: f.answer ?? "",
        })),
        // Seed has no dates: later in the list counts as newer.
        createdAt: new Date(Date.UTC(2026, 0, 1 + (p.order ?? 0))).toISOString(),
      };
    });
}

export function seedPosts(): Post[] {
  return seed.posts.map((p) => {
    const q = p as typeof p & {
      featured?: boolean;
      heroImage?: SeedImage;
      date?: string | null;
      readTime?: string | null;
    };
    return {
      slug: q.slug,
      title: q.title,
      category: q.category,
      excerpt: q.excerpt,
      readTime: q.readTime ? `${q.readTime.replace(/ read$/, "")} read` : "",
      publishedAt: q.date ?? "",
      featured: Boolean(q.featured),
      image: img(q.heroImage),
    };
  });
}

type SeedBlock = {
  type: string;
  id?: string;
  text?: string;
  items?: string[];
  image?: SeedImage;
  caption?: string;
  heading?: string;
  buttonLabel?: string;
};

/** Heading ids for the table of contents ("Step 1: Measure the wall" → "step-1-measure-the-wall"). */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function seedBlocks(body: SeedBlock[] | null | undefined): PostBlock[] {
  return (body ?? []).flatMap((b): PostBlock[] => {
    switch (b.type) {
      case "lede":
      case "p":
      case "quote":
        return [{ type: b.type, text: b.text ?? "" }];
      case "h2":
      case "h3":
        return [{ type: b.type, id: b.id ?? headingId(b.text ?? ""), text: b.text ?? "" }];
      case "ul":
      case "ol":
        return [{ type: b.type, items: b.items ?? [] }];
      case "image":
        return [{ type: "image", image: img(b.image), caption: b.caption }];
      case "cta":
      case "callout":
        return [
          { type: "cta", heading: b.heading ?? "", text: b.text, buttonLabel: b.buttonLabel },
        ];
      default:
        return [];
    }
  });
}

export function seedPostDetails(): PostDetail[] {
  const posts = seedPosts();
  return seed.posts.map((p, i) => {
    const q = p as typeof p & {
      body?: SeedBlock[];
      author?: string;
      updated?: string;
      tags?: string[];
      metaCategories?: string[];
      heroImagePostPage?: SeedImage;
      keyTakeaways?: string[];
      faqs?: { question: string; answer: string | null }[];
      piecesMentioned?: string[];
      relatedPosts?: string[];
    };
    const base = posts[i];
    return {
      ...base,
      hero: img(q.heroImagePostPage) ?? base.image,
      body: seedBlocks(q.body),
      author: q.author ?? "The Zenwoods team",
      updatedAt: q.updated ?? undefined,
      categories: q.metaCategories ?? [base.category],
      tags: q.tags ?? [],
      keyTakeaways: q.keyTakeaways ?? [],
      faqs: (q.faqs ?? []).map((f, j) => ({
        id: `${base.slug}-faq-${j + 1}`,
        question: f.question,
        answer: f.answer ?? "",
      })),
      piecesMentioned: q.piecesMentioned ?? [],
      relatedPosts: q.relatedPosts ?? [],
    };
  });
}

export function seedFaqs(): Faq[] {
  return seed.faqs.map((f, i) => ({
    id: `faq-${i + 1}`,
    question: f.question,
    answer: f.answer ?? "",
  }));
}

export function seedTestimonials(): Testimonial[] {
  return seed.testimonials.map((t, i) => ({
    id: `testimonial-${i + 1}`,
    quote: t.quote,
    name: t.name,
    location: t.location,
    pieceLabel: t.piece,
    rating: t.rating,
    image: img(t.image),
    avatar: img(t.avatar ? { ...t.avatar, alt: "" } : null),
  }));
}

/** Header social-proof avatars (Figma 271:1064–1066). */
export function seedAvatars(): ImageRef[] {
  return [1, 2, 3]
    .map((n) => img({ file: `/images/seed/avatars/avatar-${n}.jpg`, alt: "" }))
    .filter((i): i is ImageRef => i !== null);
}

/**
 * Footer wordmark letter photos, Z E N W O O D S (Figma 271:1365–1372), in
 * /images/wordmark/{z,e,n,w,o,o2,d,s}.jpg. Close-up seed photos stand in for
 * any that are missing.
 */
export function seedWordmarkPhotos(): (string | null)[] {
  const real = ["z", "e", "n", "w", "o", "o2", "d", "s"];
  const standIn = [
    "/images/seed/products/arlo-three-seater-sofa-detail-walnut.jpg",
    "/images/seed/products/arlo-three-seater-sofa-detail-linen.jpg",
    "/images/seed/process/03-shape.jpg",
    "/images/seed/products/arlo-three-seater-sofa-detail-arm.jpg",
    "/images/seed/products/pell-round-coffee-table-01.jpg",
    "/images/seed/products/oro-lounge-armchair-01.jpg",
    "/images/seed/process/02-share.jpg",
    "/images/seed/products/lune-cane-sideboard-01.jpg",
  ];
  return real.map(
    (l, i) =>
      img({ file: `/images/wordmark/${l}.jpg`, alt: "" })?.src ??
      img({ file: standIn[i]!, alt: "" })?.src ??
      null,
  );
}
