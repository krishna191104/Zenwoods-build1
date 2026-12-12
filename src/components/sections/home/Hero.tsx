import { Wordmark } from "@/components/layout/Wordmark";
import { ChatOnWhatsApp } from "@/components/layout/WhatsAppLink";
import { RevealImage } from "@/components/motion";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { heroPhotos } from "@/lib/content/home";
import { cn } from "@/lib/cn";

/**
 * 02 Hero (Figma 236:4311 / mobile 415:864). The ZENWOODS wordmark is the H1:
 * it rises from a mask on first paint (CSS only) and its letters swap to
 * photos on hover, like the footer. Desktop: three photos in a row.
 * Mobile: one photo and two stacked buttons.
 */
export function Hero({ line, letterPhotos }: { line: string; letterPhotos: (string | null)[] }) {
  return (
    <section aria-labelledby="hero-title" className="bg-surface-page pt-6 pb-10 lg:pt-16 lg:pb-4">
      <div className="flex flex-col items-center gap-4 px-4 md:px-8 lg:gap-6 lg:px-16">
        <h1 id="hero-title" className="w-full">
          <Wordmark photos={letterPhotos} tone="heading" reveal />
        </h1>
        <p className="max-w-[300px] text-center type-body-sm text-body md:max-w-[520px] lg:max-w-[640px] lg:type-title">
          {line}
        </p>
      </div>
      <div className="mt-6 flex gap-3 px-4 md:px-8 lg:mt-16 lg:px-4">
        {heroPhotos.map((p, i) => (
          <RevealImage key={p.src} className={cn("flex-1", i > 0 && "hidden md:block")}>
            <Photo
              src={p.src}
              alt={p.alt}
              priority={i === 0}
              sizes="(min-width: 768px) 33vw, 100vw"
              frameClassName="aspect-[358/320] rounded-card-sm border border-[var(--zw-stone-900)] md:aspect-[466/427]"
            />
          </RevealImage>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-3 px-4 md:hidden">
        <ButtonLink href="/collections" fullWidth>
          Browse collections
        </ButtonLink>
        <ChatOnWhatsApp variant="outline" fullWidth />
      </div>
    </section>
  );
}
