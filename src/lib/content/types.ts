export type ImageRef = { src: string; alt: string; width?: number; height?: number };

export type SiteSettings = {
  siteName: string;
  whatsappNumber: string;
  email: string;
  serviceArea: string;
  tagline: string;
  footerStatement: string;
  copyright: string;
  trustBand: string[];
  socials: { platform: string; url: string }[];
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  shortLabel?: string;
  image: ImageRef | null;
};

export type Swatch = { name: string; swatch: string; isDefault?: boolean };

export type Product = {
  id: string;
  slug: string;
  name: string;
  shortLine: string;
  categorySlug: string;
  description?: string;
  gallery: ImageRef[];
  sizeOptions: { label: string; dimensions?: string; isCustom?: boolean; isDefault?: boolean }[];
  fabricOptions: Swatch[];
  finishOptions: Swatch[];
  specs: { label: string; value: string }[];
  leadTime?: string;
  /** Short name for the product page heading, e.g. "Arlo". Defaults to the first word. */
  displayName?: string;
  /** e.g. "Three-seater sofa". */
  typeLabel?: string;
  /** Small label beside the name, e.g. "Made in Chennai". */
  eyebrow?: string;
  /** Close-up photos with captions ("Made to last, made to fit"). */
  detailPanels: { caption: string; image: ImageRef | null }[];
  /** Slugs of up to four pieces shown under "Pairs well with". */
  pairsWith: string[];
  /** Product-specific FAQs; the general ones are used when empty. */
  faqs: Faq[];
  /** For "Newest first" sorting (ISO date). */
  createdAt?: string;
};

export type Post = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  publishedAt: string;
  featured: boolean;
  image: ImageRef | null;
};

/** One block of a post body, the same shape from the seed and from Sanity. */
export type PostBlock =
  | { type: "lede" | "p" | "quote"; text: string }
  | { type: "h2" | "h3"; id: string; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "image"; image: ImageRef | null; caption?: string }
  | { type: "callout"; title?: string; text: string }
  | { type: "cta"; heading: string; text?: string; buttonLabel?: string };

/** A post with everything the post page needs. */
export type PostDetail = Post & {
  /** Wide hero for the post page (falls back to the card image). */
  hero: ImageRef | null;
  body: PostBlock[];
  author: string;
  updatedAt?: string;
  /** Shown as the "Category" chips in the meta row. */
  categories: string[];
  tags: string[];
  keyTakeaways: string[];
  faqs: Faq[];
  /** Product slugs. */
  piecesMentioned: string[];
  /** Post slugs chosen by the editor; filled up automatically when short. */
  relatedPosts: string[];
};

export type Faq = { id: string; question: string; answer: string };

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  location?: string;
  pieceLabel?: string;
  rating?: number;
  image: ImageRef | null;
  avatar?: ImageRef | null;
};
