import type { Product } from "@/lib/content/types";

/** Wood finishes and widths from the Filters sheet (Figma 416:1244). */
export const FINISHES = ["Walnut", "Teak", "Natural oak", "Ebonised"] as const;
export const WIDTHS = [
  { id: "under-180", label: "Under 180 cm", test: (w: number) => w < 180 },
  { id: "180-220", label: "180–220 cm", test: (w: number) => w >= 180 && w <= 220 },
  { id: "over-220", label: "Over 220 cm", test: (w: number) => w > 220 },
] as const;
export const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest first" },
] as const;

export type SortId = (typeof SORTS)[number]["id"];
export type Filters = {
  category: string | null;
  finish: string | null;
  width: string | null;
  sort: SortId;
};
export const EMPTY: Filters = { category: null, finish: null, width: null, sort: "featured" };

/** Widths (cm) a piece can be made in: the first number of each size's dimensions. */
export function widthsOf(p: Product): number[] {
  return p.sizeOptions
    .map((s) => s.dimensions?.match(/\d+(\.\d+)?/)?.[0])
    .filter(Boolean)
    .map(Number);
}

export function matches(p: Product, f: Omit<Filters, "sort">): boolean {
  if (f.category && p.categorySlug !== f.category) return false;
  if (f.finish && !p.finishOptions.some((o) => o.name.toLowerCase() === f.finish!.toLowerCase()))
    return false;
  if (f.width) {
    const band = WIDTHS.find((w) => w.id === f.width);
    if (band && !widthsOf(p).some(band.test)) return false;
  }
  return true;
}

export function apply(products: Product[], f: Filters): Product[] {
  const list = products.filter((p) => matches(p, f));
  if (f.sort === "newest")
    return [...list].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  return list;
}

const WORDS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];
export const countWord = (n: number) => WORDS[n] ?? String(n);
