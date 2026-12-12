import type { Faq } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

/** Structured data for search engines (schema.org JSON-LD). */
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs
      .filter((f) => f.answer)
      .map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Home page: who Zenwoods is and how to reach it. No street address: there is no showroom. */
export function organizationJsonLd({
  whatsappNumber,
  email,
  description,
  sameAs,
}: {
  whatsappNumber: string;
  email?: string;
  description: string;
  sameAs: string[];
}) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": absoluteUrl("/#organization"),
      name: "Zenwoods",
      url: absoluteUrl("/"),
      logo: absoluteUrl("/android-chrome-192.png"),
      image: absoluteUrl("/og-default.jpg"),
      description,
      email: email || undefined,
      telephone: `+${whatsappNumber}`,
      areaServed: { "@type": "City", name: "Chennai" },
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: `+${whatsappNumber}`,
        areaServed: "IN",
      },
      sameAs: sameAs.length ? sameAs : undefined,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Zenwoods",
      url: absoluteUrl("/"),
      publisher: { "@id": absoluteUrl("/#organization") },
    },
  ];
}
