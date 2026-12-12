import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sanityClient } from "@/lib/sanity/client";
import { urlForImage } from "@/lib/sanity/image";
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
import {
  seedCategories,
  seedFaqs,
  headingId,
  seedPostDetails,
  seedPosts,
  seedProducts,
  seedSiteSettings,
  seedTestimonials,
} from "./seed";

/**
 * Content layer. Reads from Sanity when NEXT_PUBLIC_SANITY_PROJECT_ID is set,
 * otherwise from the local seed. Every function is cached with `use cache`
 * so pages pre-render as static HTML; tag-based revalidation ("sanity") lets a
 * Sanity webhook refresh them (added with the pages).
 */
export type * from "./types";

/**
 * Falls back to the seed when Sanity can't be reached, or when the dataset is
 * still empty (before `npm run seed:import`), so the site never renders blank.
 */
async function orSeed<T>(seedFn: () => T, run: () => Promise<T>): Promise<T> {
  try {
    const out = await run();
    if (Array.isArray(out) && out.length === 0) return seedFn();
    return out;
  } catch (err) {
    console.warn("[content] Sanity unavailable, using seed:", (err as Error).message);
    return seedFn();
  }
}

type SanityImage = { asset?: { _ref: string }; alt?: string } | null;

function image(i: SanityImage): ImageRef | null {
  if (!i?.asset) return null;
  return { src: urlForImage(i).url(), alt: i.alt ?? "" };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("sanity", "siteSettings");
  cacheLife("hours");
  const fallback = seedSiteSettings();
  if (!sanityClient) return fallback;
  const s = await orSeed<Partial<SiteSettings> | null>(
    () => null,
    () =>
      sanityClient!.fetch<Partial<SiteSettings> | null>(
        `*[_type == "siteSettings"][0]{siteName, whatsappNumber, email, serviceArea, tagline, footerStatement, copyright, trustBand, socials[]{platform, url}}`,
      ),
  );
  return {
    ...fallback,
    ...Object.fromEntries(Object.entries(s ?? {}).filter(([, v]) => v != null)),
  };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("sanity", "category");
  cacheLife("hours");
  if (!sanityClient) return seedCategories();
  return orSeed(seedCategories, async () => {
    const rows = await sanityClient!.fetch<(Omit<Category, "image"> & { image: SanityImage })[]>(
      `*[_type == "category"] | order(order asc){"id": _id, "slug": slug.current, name, shortLabel, image}`,
    );
    return rows.map((r) => ({ ...r, image: image(r.image) }));
  });
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("sanity", "product");
  cacheLife("hours");
  if (!sanityClient) return seedProducts();
  return orSeed(seedProducts, async () => {
    type Row = Omit<Product, "gallery" | "detailPanels"> & {
      gallery: SanityImage[];
      detailPanels: { caption: string; image: SanityImage }[];
    };
    const rows = await sanityClient!.fetch<Row[]>(
      `*[_type == "product"] | order(order asc){
        "id": _id, "slug": slug.current, name, shortLine, "categorySlug": category->slug.current, description,
        gallery, "sizeOptions": coalesce(sizeOptions, []), "fabricOptions": coalesce(fabricOptions, []),
        "finishOptions": coalesce(finishOptions, []), "specs": coalesce(specs, []), leadTime,
        displayName, typeLabel, eyebrow, "detailPanels": coalesce(detailPanels, []),
        "pairsWith": coalesce(pairsWith[]->slug.current, []),
        "faqs": coalesce(faqs[]->{"id": _id, question, answer}, []),
        "createdAt": _createdAt
      }`,
    );
    return rows.map((r) => ({
      ...r,
      gallery: (r.gallery ?? []).map(image).filter(Boolean) as ImageRef[],
      detailPanels: r.detailPanels.map((d) => ({ caption: d.caption, image: image(d.image) })),
    }));
  });
}

export async function getProduct(slug: string): Promise<Product | null> {
  const all = await getProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheTag("sanity", "post");
  cacheLife("hours");
  if (!sanityClient) return seedPosts();
  return orSeed(seedPosts, async () => {
    const rows = await sanityClient!.fetch<(Omit<Post, "image"> & { hero: SanityImage })[]>(
      `*[_type == "post"] | order(publishedAt desc){"slug": slug.current, title, category, excerpt, readTime, publishedAt, "featured": coalesce(featured, false), hero}`,
    );
    return rows.map(({ hero, ...r }) => ({ ...r, image: image(hero) }));
  });
}

type PtSpan = { _type: string; text?: string };
type PtNode = {
  _type: string;
  style?: string;
  listItem?: "bullet" | "number";
  children?: PtSpan[];
  asset?: { _ref: string };
  alt?: string;
  caption?: string;
  title?: string;
  text?: string;
  heading?: string;
  buttonLabel?: string;
};

/**
 * Portable Text → the site's block shape. Inline marks (bold, links) are kept
 * as plain text for now: the designs only use plain paragraphs.
 */
function fromPortableText(nodes: PtNode[] | null | undefined): PostBlock[] {
  const out: PostBlock[] = [];
  for (const n of nodes ?? []) {
    if (n._type === "block") {
      const text = (n.children ?? []).map((c) => c.text ?? "").join("");
      if (n.listItem) {
        const kind = n.listItem === "number" ? "ol" : "ul";
        const last = out[out.length - 1];
        if (last && last.type === kind) last.items.push(text);
        else out.push({ type: kind, items: [text] });
      } else if (n.style === "h2" || n.style === "h3") {
        out.push({ type: n.style, id: headingId(text), text });
      } else if (n.style === "lede") {
        out.push({ type: "lede", text });
      } else if (n.style === "blockquote") {
        out.push({ type: "quote", text });
      } else if (text.trim()) {
        out.push({ type: "p", text });
      }
    } else if (n._type === "imageWithAlt" || n._type === "image") {
      out.push({ type: "image", image: image(n), caption: n.caption });
    } else if (n._type === "callout") {
      out.push({ type: "callout", title: n.title, text: n.text ?? "" });
    } else if (n._type === "ctaBlock") {
      out.push({
        type: "cta",
        heading: n.heading ?? "",
        text: n.text,
        buttonLabel: n.buttonLabel,
      });
    }
  }
  return out;
}

export async function getPostDetails(): Promise<PostDetail[]> {
  "use cache";
  cacheTag("sanity", "post");
  cacheLife("hours");
  if (!sanityClient) return seedPostDetails();
  return orSeed(seedPostDetails, async () => {
    type Row = Omit<
      PostDetail,
      "image" | "hero" | "body" | "faqs" | "categories" | "tags" | "relatedPosts"
    > & {
      heroImage: SanityImage;
      body: PtNode[] | null;
      faqs: Faq[] | null;
      keyTakeaways: string[] | null;
      piecesMentioned: string[] | null;
    };
    const rows = await sanityClient!.fetch<Row[]>(
      `*[_type == "post"] | order(publishedAt desc){
        "slug": slug.current, title, category, excerpt, readTime, publishedAt,
        "featured": coalesce(featured, false), "heroImage": hero, body,
        "author": coalesce(author.name, "The Zenwoods team"), updatedAt,
        keyTakeaways, "faqs": faqs[]->{"id": _id, question, answer},
        "piecesMentioned": piecesMentioned[]->slug.current
      }`,
    );
    return rows.map(({ heroImage, ...r }) => ({
      ...r,
      image: image(heroImage),
      hero: image(heroImage),
      body: fromPortableText(r.body),
      author: r.author ?? "The Zenwoods team",
      updatedAt: r.updatedAt ?? undefined,
      categories: [r.category],
      tags: [r.category],
      keyTakeaways: r.keyTakeaways ?? [],
      faqs: (r.faqs ?? []).filter((f) => f?.question),
      piecesMentioned: (r.piecesMentioned ?? []).filter(Boolean),
      relatedPosts: [],
    }));
  });
}

export async function getPost(slug: string): Promise<PostDetail | null> {
  const all = await getPostDetails();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheTag("sanity", "faq");
  cacheLife("hours");
  if (!sanityClient) return seedFaqs();
  return orSeed(seedFaqs, async () => {
    return sanityClient!.fetch<Faq[]>(
      `*[_type == "faq" && scope == "general"] | order(order asc){"id": _id, question, answer}`,
    );
  });
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheTag("sanity", "testimonial");
  cacheLife("hours");
  if (!sanityClient) return seedTestimonials();
  return orSeed(seedTestimonials, async () => {
    const rows = await sanityClient!.fetch<
      (Omit<Testimonial, "image" | "avatar"> & { image: SanityImage; avatar: SanityImage })[]
    >(
      `*[_type == "testimonial"] | order(order asc){"id": _id, quote, name, location, pieceLabel, rating, image, avatar}`,
    );
    return rows.map((r) => ({ ...r, image: image(r.image), avatar: image(r.avatar) }));
  });
}
