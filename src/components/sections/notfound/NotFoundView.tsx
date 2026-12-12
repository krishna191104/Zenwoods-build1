import Link from "next/link";
import { ProductCard } from "@/components/cards/ProductCard";
import { ChatOnWhatsApp } from "@/components/layout/WhatsAppLink";
import { RevealImage } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { getProducts } from "@/lib/content";

const POPULAR = [
  "arlo-three-seater-sofa",
  "mira-oval-dining-table",
  "oro-lounge-armchair",
  "lune-cane-sideboard",
];

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/blogs", label: "Blogs" },
  { href: "/#faq", label: "FAQs" },
];

/** 404 (Figma 391:6361 desktop, 425:1211 mobile). Used for every missing page. */
export async function NotFoundView() {
  const products = await getProducts();
  const popular = POPULAR.map((s) => products.find((p) => p.slug === s)).filter(
    (p) => p !== undefined,
  );

  return (
    <>
      <section
        aria-labelledby="nf-title"
        className="px-4 pt-8 pb-14 md:px-8 lg:flex lg:items-center lg:justify-between lg:gap-16 lg:px-16 lg:pt-16 lg:pb-[100px]"
      >
        <div className="flex max-w-[560px] flex-col items-start">
          <p className="type-label text-accent">Error 404</p>
          <p
            aria-hidden="true"
            className="mt-6 font-serif text-[120px] leading-[0.9] text-heading lg:text-[200px]"
          >
            404
          </p>
          <h1 id="nf-title" className="mt-2 type-h1 text-heading">
            This page has wandered off
          </h1>
          <p className="mt-5 max-w-[480px] type-body-sm text-body lg:type-body">
            The link may be old, or the page has moved. Let’s get you back to something comfortable.
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 md:w-auto md:flex-row">
            <ButtonLink href="/collections" className="w-full md:w-auto">
              Browse collections
            </ButtonLink>
            <ChatOnWhatsApp variant="outline" className="w-full md:w-auto" />
          </div>
          <nav aria-label="Other pages" className="mt-6 flex flex-wrap items-center gap-x-4">
            <span className="type-caption text-muted">Or go to:</span>
            <ul className="flex flex-wrap gap-x-4">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex min-h-11 items-center type-caption text-accent underline underline-offset-4 hover:text-heading"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <RevealImage className="mt-10 w-full lg:mt-0 lg:max-w-[560px]">
          <Photo
            src="/images/seed/categories/sofas-and-seating.jpg"
            alt=""
            priority
            sizes="(min-width: 1024px) 560px, 100vw"
            frameClassName="aspect-square w-full rounded-t-[50%]"
          />
        </RevealImage>
      </section>

      {popular.length ? (
        <section
          aria-labelledby="popular-title"
          className="bg-surface-alt px-4 py-14 md:px-8 lg:px-16 lg:py-[88px]"
        >
          <h2 id="popular-title" className="type-h2 text-heading">
            Popular pieces
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 lg:mt-10 lg:grid-cols-4 lg:gap-6">
            {popular.map((p) => (
              <li key={p.slug}>
                <ProductCard
                  size="responsive"
                  product={{
                    id: p.id,
                    slug: p.slug,
                    name: p.name,
                    shortLine: p.shortLine,
                    image: p.gallery[0] ?? null,
                  }}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
