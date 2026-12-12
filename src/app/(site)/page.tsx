import type { Metadata } from "next";
import { JsonLd, faqJsonLd, organizationJsonLd } from "@/components/seo/JsonLd";
import { Collections } from "@/components/sections/home/Collections";
import { Cta } from "@/components/sections/home/Cta";
import { Faq } from "@/components/sections/home/Faq";
import { Featured } from "@/components/sections/home/Featured";
import { Hero } from "@/components/sections/home/Hero";
import { Process } from "@/components/sections/home/Process";
import { Statement } from "@/components/sections/home/Statement";
import { Testimonials } from "@/components/sections/home/Testimonials";
import { TrustBand } from "@/components/sections/TrustBand";
import {
  getCategories,
  getFaqs,
  getProducts,
  getSiteSettings,
  getTestimonials,
} from "@/lib/content";
import { featuredSlugs } from "@/lib/content/home";
import { seedWordmarkPhotos } from "@/lib/content/seed";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [settings, categories, products, faqs, testimonials] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getProducts(),
    getFaqs(),
    getTestimonials(),
  ]);
  const featured = featuredSlugs
    .map((s) => products.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const homeFaqs = faqs.slice(0, 5);
  return (
    <>
      <JsonLd
        data={[
          ...organizationJsonLd({
            whatsappNumber: settings.whatsappNumber,
            email: settings.email,
            description:
              "Customisable furniture, made to order in Chennai, in your size, fabric and finish.",
            sameAs: settings.socials.map((s) => s.url),
          }),
          faqJsonLd(homeFaqs),
        ]}
      />
      <Hero
        line="Customisable furniture, made to order in Chennai, in your size, fabric and finish."
        letterPhotos={seedWordmarkPhotos()}
      />
      <TrustBand phrases={settings.trustBand} />
      <Statement />
      <Collections categories={categories} />
      <Featured products={featured.length ? featured : products.slice(0, 8)} />
      <Process />
      <Testimonials items={testimonials} />
      <Faq faqs={homeFaqs} />
      <Cta />
    </>
  );
}
