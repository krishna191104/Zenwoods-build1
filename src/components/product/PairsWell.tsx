import { ProductCard } from "@/components/cards/ProductCard";
import { Reveal, RevealText } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import type { Product } from "@/lib/content/types";

/** 03 Pairs well with (Figma 355:20475). Four cards; sideways scroll on mobile. */
export function PairsWell({ title, products }: { title: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section aria-labelledby="pairs-title" className="bg-surface-page py-14 lg:pb-[120px]">
      <div className="flex items-end justify-between gap-6 px-4 md:px-8 lg:px-16">
        <RevealText id="pairs-title" className="type-h2 text-heading">
          {title}
        </RevealText>
        <span className="hidden shrink-0 md:flex">
          <ButtonLink href="/collections">View all furniture</ButtonLink>
        </span>
      </div>
      <ul className="mt-6 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-4 overflow-x-auto px-4 md:px-8 lg:mt-16 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-16">
        {products.map((p, i) => (
          <li key={p.id} className="w-[42vw] shrink-0 snap-start lg:w-auto">
            <Reveal index={i}>
              <ProductCard
                product={{
                  id: p.id,
                  slug: p.slug,
                  name: p.name,
                  shortLine: p.shortLine,
                  image: p.gallery[0] ?? null,
                }}
              />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
