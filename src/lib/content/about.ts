import type { ImageRef } from "./types";

/**
 * Fixed About page copy and photos (Figma 355:21279 / 425:863). Not in Sanity yet.
 */
export const aboutCover: ImageRef = {
  src: "/images/seed/about/cover.jpg",
  alt: "Our workshop in Chennai: workbenches, clamps on the wall and chair frames in progress",
};

export type AboutStep = { title: string; body: string; image: ImageRef };

export const aboutSteps: AboutStep[] = [
  {
    title: "Choose your design",
    body: "Find a piece from our collections that complements your space and style.",
    image: {
      src: "/images/seed/process/01-choose.jpg",
      alt: "Hands leafing through a furniture catalogue",
    },
  },
  {
    title: "Make it yours",
    body: "Personalise the dimensions, materials, fabrics and finishes to suit your preferences.",
    image: {
      src: "/images/seed/process/03-shape.jpg",
      alt: "Fabric and wood swatches laid on a sofa sketch",
    },
  },
  {
    title: "Crafted with care",
    body: "We bring your chosen design to life, paying attention to its construction, proportions and details.",
    image: {
      src: "/images/seed/about/step-3.jpg",
      alt: "A craftsman cutting a joint with a mallet and chisel",
    },
  },
  {
    title: "Made for your home",
    body: "A thoughtfully crafted piece that feels right at home in your everyday life.",
    image: {
      src: "/images/seed/process/04-delivered.jpg",
      alt: "A finished sofa placed in a living room",
    },
  },
];

export const aboutStory = {
  then: {
    image: {
      src: "/images/seed/about/story-then.jpg",
      alt: "An old photo of a wooden dining table in a family home",
    },
    caption: "Then · the table as it left our workshop",
  },
  now: {
    image: {
      src: "/images/seed/posts/the-table-that-came-back.jpg",
      alt: "The same table, restored, in a family dining room",
    },
    caption: "Now · restored by his son, still in daily use",
  },
  paragraphs: [
    "Years ago, one of our early customers brought home a handcrafted wooden table. Decades later, his son restored it with a few personal touches and kept using it in his own home.",
    "Stories like these remind us that furniture is more than something we make. It becomes part of people’s lives, homes and memories.",
  ],
};
