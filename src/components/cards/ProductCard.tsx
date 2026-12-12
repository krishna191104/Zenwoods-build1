import Link from "next/link";
import { AddButton } from "@/components/ui/AddButton";
import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/cn";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  /** "Customise size · fabric · finish" or the piece's own short line. */
  shortLine: string;
  image?: { src: string; alt: string } | null;
};

type ProductCardProps = {
  product: ProductCardData;
  /**
   * "desktop" (Figma 221:1423): 1:1 photo r14, centred Title + Label, "+" 36 at 12/12.
   * "mobile" (414:988): 1:1 photo r12, left-aligned 17px name + 10px meta, "+" 32 at 8/8.
   * "responsive": mobile below 1024, desktop from 1024.
   */
  size?: "desktop" | "mobile" | "responsive";
  /** "page" (heading/muted text, default) or "inverse" for dark bands. */
  tone?: "page" | "inverse";
  sizes?: string;
  priority?: boolean;
  className?: string;
};

/**
 * Product Card. The whole card is one link; the "+" keeps its own hover and
 * sits outside the link so it is a separate control. Hover: photo zooms to 1.04
 * inside its rounded frame (400ms ease-out) and the title underlines.
 */
export function ProductCard({
  product,
  size = "responsive",
  tone = "page",
  sizes = "(min-width: 1024px) 310px, 50vw",
  priority,
  className,
}: ProductCardProps) {
  const href = `/collections/${product.slug}`;
  const d = size === "desktop";
  const m = size === "mobile";
  const r = size === "responsive";
  const piece = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    image: product.image ?? undefined,
  };

  return (
    <article className={cn("zw-card relative", className)}>
      <Link
        href={href}
        className={cn(
          "flex w-full flex-col rounded-card-sm focus-visible:outline-offset-4",
          d && "items-center gap-[18px]",
          m && "items-start gap-2",
          r && "items-start gap-2 lg:items-center lg:gap-[18px]",
        )}
      >
        <Photo
          src={product.image?.src}
          alt={product.image?.alt ?? product.name}
          sizes={sizes}
          priority={priority}
          frameClassName={cn(
            "zw-card-media aspect-square w-full",
            d && "rounded-[14px]",
            m && "rounded-card-sm",
            r && "rounded-card-sm lg:rounded-[14px]",
          )}
        />
        <span
          className={cn(
            "flex w-full flex-col",
            d && "items-center gap-[18px] text-center",
            m && "gap-2",
            r && "gap-2 lg:items-center lg:gap-[18px] lg:text-center",
          )}
        >
          <h3
            className={cn(
              "zw-card-title",
              tone === "page" ? "text-heading" : "text-inverse",
              d && "type-d-title",
              m && "font-serif text-[17px] leading-[1.25]",
              r && "font-serif text-[17px] leading-[1.25] lg:type-d-title",
            )}
          >
            {product.name}
          </h3>
          <p
            className={cn(
              tone === "page" ? "text-muted" : "text-inverse",
              d && "type-label",
              m && "font-sans text-[10px] font-semibold tracking-[0.1em] uppercase",
              r && "font-sans text-[10px] font-semibold tracking-[0.1em] uppercase lg:type-label",
            )}
          >
            {product.shortLine}
          </p>
        </span>
      </Link>
      <AddButton
        piece={piece}
        size={m ? 32 : 36}
        className={cn(
          "absolute",
          d && "top-3 right-3",
          m && "top-2 right-2",
          r && "top-2 right-2 lg:top-3 lg:right-3",
        )}
      />
    </article>
  );
}
