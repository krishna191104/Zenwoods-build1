import type { ProcessStep } from "@/components/cards/ProcessCard";

/**
 * Fixed Home page copy (Figma 236:4310 / 415:864). Not in Sanity yet: these
 * are design sections rather than content collections.
 */
export const processSteps: ProcessStep[] = [
  {
    title: "Choose a design",
    body: "Explore our sofas, tables, beds and storage, and choose the design closest to what you have in mind. You can change it from there.",
    chips: ["Sofas", "Tables", "Beds", "Storage"],
    image: {
      src: "/images/seed/process/01-choose.jpg",
      alt: "Hands leafing through a furniture catalogue",
    },
  },
  {
    title: "Share your room",
    body: "Message us on WhatsApp with measurements, a few photos or a quick sketch. Whatever you have is enough to begin.",
    chips: ["Photos", "Sizes", "A rough sketch"],
    image: {
      src: "/images/seed/process/02-share.jpg",
      alt: "A woman measuring a wall with a tape measure",
    },
  },
  {
    title: "Shape the details",
    body: "Together we settle dimensions, upholstery, wood finish and small design changes. You approve a final drawing before we begin.",
    chips: ["Size", "Fabric", "Finish", "Details"],
    image: {
      src: "/images/seed/process/03-shape.jpg",
      alt: "Fabric and wood swatches laid on a sofa sketch",
    },
  },
  {
    title: "Made & delivered",
    body: "We make your furniture to order and deliver it to your home in Chennai, placed where you planned it.",
    chips: ["Made to order", "Delivery in 6–8 weeks"],
    image: {
      src: "/images/seed/process/04-delivered.jpg",
      alt: "Two men placing a sofa in a living room",
    },
  },
];

/** Featured designs, in the Figma order. Mobile shows the first six. */
export const featuredSlugs = [
  "arlo-three-seater-sofa",
  "mira-oval-dining-table",
  "lune-cane-sideboard",
  "oro-lounge-armchair",
  "sora-upholstered-bed",
  "pell-round-coffee-table",
  "wren-open-bookshelf",
  "ilo-dining-chair",
];

/** Hero photo row (Figma 236:4327–4329). */
export const heroPhotos = [
  {
    src: "/images/seed/home/hero-1.jpg",
    alt: "A built-in window seat with olive cushions on a walnut base, in a sunlit alcove",
  },
  {
    src: "/images/seed/home/hero-2.jpg",
    alt: "A linen armchair on a walnut frame beside a tall arched window",
  },
  {
    src: "/images/seed/home/hero-3.jpg",
    alt: "A walnut sideboard with cane-panelled doors in a sunlit room",
  },
];

/** Inline photos in the statement (Figma 236:4335, 236:4338, 236:4342). Decorative. */
export const statementPills = [
  { src: "/images/seed/home/statement-1.jpg", alt: "" },
  { src: "/images/seed/home/statement-2.jpg", alt: "" },
  { src: "/images/seed/home/statement-3.jpg", alt: "" },
];

export const ctaPhoto = {
  src: "/images/seed/products/oro-lounge-armchair-01.jpg",
  alt: "A terracotta bouclé armchair",
};
