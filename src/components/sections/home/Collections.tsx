import { CollectionCard } from "@/components/cards/CollectionCard";
import { Reveal, RevealText } from "@/components/motion";
import type { Category } from "@/lib/content";

/**
 * 04 Collections (Figma 236:4344). Heading left, intro right, four arch
 * cards. Mobile: the arches scroll sideways with snap.
 */
export function Collections({ categories }: { categories: Category[] }) {
  return (
    <section
      aria-labelledby="collections-title"
      className="bg-surface-page pt-14 pb-14 lg:pt-[120px] lg:pb-[120px]"
    >
      <div className="flex flex-col gap-4 px-5 md:px-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12 lg:px-16">
        <RevealText id="collections-title" className="max-w-[817px] type-h2 text-heading">
          Furniture for every room, made to your measure
        </RevealText>
        <Reveal index={1} className="max-w-[368px]">
          <p className="type-body-sm text-muted lg:type-body">
            Wooden furniture for every room. Start with one of our designs, then customise its size,
            upholstery and finish.
          </p>
        </Reveal>
      </div>
      <ul className="mt-8 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-4 overflow-x-auto px-5 pb-2 md:px-8 lg:mt-16 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-16">
        {categories.slice(0, 4).map((c, i) => (
          <li
            key={c.slug}
            className="w-[62vw] max-w-[310px] shrink-0 snap-start lg:w-auto lg:max-w-none"
          >
            <Reveal index={i}>
              <CollectionCard collection={c} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
