"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ImageRef, Product, SiteSettings } from "@/lib/content/types";
import { FALLBACK_WHATSAPP_NUMBER, GENERAL_GREETING, waLink } from "@/lib/whatsapp";

/** Server-fetched data the client shell needs (settings, product options, shell photos). */
export type SiteData = {
  settings: Pick<
    SiteSettings,
    "whatsappNumber" | "email" | "serviceArea" | "footerStatement" | "copyright"
  >;
  /** Options per product slug, for "Edit choices" in the panels. */
  products: Pick<
    Product,
    | "id"
    | "slug"
    | "name"
    | "shortLine"
    | "gallery"
    | "sizeOptions"
    | "fabricOptions"
    | "finishOptions"
  >[];
  categories: { slug: string; name: string }[];
  avatars: ImageRef[];
  /** Footer wordmark letter photos, in letter order Z E N W O O D S (null = none yet). */
  wordmarkPhotos: (string | null)[];
};

const fallback: SiteData = {
  settings: {
    whatsappNumber: FALLBACK_WHATSAPP_NUMBER,
    email: "",
    serviceArea: "Serving homes across Chennai",
    footerStatement: "Customisable furniture, made to order in Chennai.",
    copyright: "© 2026 Zenwoods. Made to order, made to stay.",
  },
  products: [],
  categories: [],
  avatars: [],
  wordmarkPhotos: [],
};

const SiteDataContext = createContext<SiteData>(fallback);

export function SiteDataProvider({ value, children }: { value: SiteData; children: ReactNode }) {
  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>;
}

export const useSiteData = () => useContext(SiteDataContext);

/** wa.me link with the general greeting, for every "Chat on WhatsApp" button. */
export function useGeneralWhatsAppLink(): string {
  return waLink(useSiteData().settings.whatsappNumber, GENERAL_GREETING);
}
