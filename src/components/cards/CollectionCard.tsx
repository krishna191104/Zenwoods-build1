import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/cn";

export type CollectionCardData = {
  slug: string;
  name: string;
  image?: { src: string; alt: string } | null;
};

/**
 * Collection Card / Arch (Figma 223:1459). 310×420 photo with a true arch:
 * top corners = width/2, bottom corners square. Title + terracotta arrow.
 * No hover is drawn for this card; it reuses the card hover (zoom + underline)
 * and the Arrow Link's 4px arrow nudge.
 */
export function CollectionCard({
  collection,
  className,
  sizes = "(min-width: 1024px) 310px, 62vw",
}: {
  collection: CollectionCardData;
  className?: string;
  sizes?: string;
}) {
  return (
    <article className={cn("zw-card group/arch", className)}>
      <Link
        href={`/collections?category=${collection.slug}`}
        className="flex flex-col items-start gap-4 focus-visible:outline-offset-4"
      >
        <Photo
          src={collection.image?.src}
          alt={collection.image?.alt ?? collection.name}
          sizes={sizes}
          // An arch: a semicircle on top whatever the width (radius = half the width).
          frameClassName="zw-card-media aspect-[31/42] w-full [border-top-left-radius:50%_36.9%] [border-top-right-radius:50%_36.9%]"
        />
        <span className="flex w-full items-center justify-between">
          <h3 className="zw-card-title type-title text-heading">{collection.name}</h3>
          <Icon
            name="arrow-right"
            size={28}
            className="text-accent transition-transform duration-fast ease-out group-hover/arch:translate-x-1 motion-reduce:group-hover/arch:translate-x-0"
          />
        </span>
      </Link>
    </article>
  );
}
