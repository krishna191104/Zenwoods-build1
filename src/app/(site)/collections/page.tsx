import type { Metadata } from "next";
import { JsonLd, faqJsonLd } from "@/components/seo/JsonLd";
import { CollectionsBrowser } from "@/components/collections/CollectionsBrowser";
import { Cta } from "@/components/sections/home/Cta";
import { Faq } from "@/components/sections/home/Faq";
import { getCategories, getFaqs, getProducts } from "@/lib/content";

export const metadata: Metadata = {
  title: "Custom sofas, tables, beds and storage",
  description:
    "Sofas, tables, beds and storage to start from. Every piece is made to order in Chennai in your size, upholstery and finish.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const [products, categories, faqs] = await Promise.all([
    getProducts(),
    getCategories(),
    getFaqs(),
  ]);
  const shownFaqs = faqs.slice(0, 5);
  return (
    <>
      <JsonLd data={faqJsonLd(shownFaqs)} />
      <CollectionsBrowser products={products} categories={categories} />
      <Faq faqs={shownFaqs} />
      <Cta />
    </>
  );
}
