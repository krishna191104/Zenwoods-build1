import { ProductCard } from "@/components/cards/ProductCard";
import { Reveal, RevealText } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import type { Product } from "@/lib/content";
import { cn } from "@/lib/cn";

/**
 * 05 Featured designs (Figma 236:4353). Olive band, two rows of four product
 * cards with the "+" save button; mobile shows six in two columns.
 */
export function Featured({ products }: { products: Product[] }) {
  return (
    <section
      aria-labelledby="featured-title"
      data-bg="dark"
      className="bg-surface-accent px-4 py-14 md:px-8 lg:px-16 lg:py-[120px]"
    >
      <RevealText
        id="featured-title"
        className="mx-auto max-w-[20ch] text-center type-h2 text-inverse lg:max-w-none"
      >
        Customisable designs to start from
      </RevealText>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:mt-16 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
        {products.map((p, i) => (
          <li key={p.id} className={cn(i >= 6 && "hidden lg:block")}>
            <Reveal index={i % 4}>
              <ProductCard
                tone="inverse"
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
      <Reveal className="mt-10 lg:mt-14">
        <div className="flex justify-center">
          <ButtonLink href="/collections" className="w-full md:w-auto">
            View all furniture
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
