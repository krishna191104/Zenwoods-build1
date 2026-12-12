"use client";

import { Reveal, RevealText } from "@/components/motion";
import Image from "next/image";
import { AnimatePresence, motion as m } from "motion/react";
import { useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { Photo } from "@/components/ui/Photo";
import type { Testimonial } from "@/lib/content/types";
import { motion } from "@/lib/tokens/motion";
import { Starburst } from "../TrustBand";

const perforation = {
  // Half-circle bites along every edge: a 7px hole every 20px, clipped to the
  // 10px outer band; the content box stays solid.
  WebkitMask:
    "radial-gradient(circle 7px, #0000 98%, #000) -10px -10px / 20px 20px round, linear-gradient(#000 0 0) content-box",
  mask: "radial-gradient(circle 7px, #0000 98%, #000) -10px -10px / 20px 20px round, linear-gradient(#000 0 0) content-box",
  maskComposite: "add",
} as const;

const ticket = {
  WebkitMask:
    "radial-gradient(circle 9px at 0 50%, #0000 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 9px at 100% 50%, #0000 98%, #000) right / 51% 100% no-repeat",
  mask: "radial-gradient(circle 9px at 0 50%, #0000 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle 9px at 100% 50%, #0000 98%, #000) right / 51% 100% no-repeat",
} as const;

function Stars({ n = 5 }: { n?: number }) {
  return (
    <span role="img" aria-label={`Rated ${n} out of 5`} className="flex gap-1.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={i < n ? "" : "opacity-30"}
        >
          <path
            fill="currentColor"
            d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z"
          />
        </svg>
      ))}
    </span>
  );
}

function ArrowButton({
  dir,
  onClick,
  disabled,
}: {
  dir: "prev" | "next";
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "prev" ? "Previous review" : "Next review"}
      className="hit-area inline-flex size-12 items-center justify-center rounded-full border border-line-inverse text-inverse transition-colors duration-fast ease-out hover:bg-surface-page hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-inverse disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-inverse"
    >
      <Icon name={dir === "prev" ? "chevron-left" : "chevron-right"} size={18} />
    </button>
  );
}

/**
 * 07 Testimonials / Stamp (Figma 271:1143). Wine band: perforated stamp photo
 * with a tilted "Made to order" ticket, then the quote, stars, customer and
 * slider controls. Reviews cross-fade (240ms); swipe works on touch.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const [i, setI] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);
  if (items.length === 0) return null;
  const t = items[i]!;
  const count = items.length;
  const go = (d: number) => setI((v) => Math.min(count - 1, Math.max(0, v + d)));
  const pad = (n: number) => String(n).padStart(2, "0");
  const stampNo = t.pieceLabel?.split(/[ ,]/)[0]?.toUpperCase() ?? "";

  return (
    <section
      aria-labelledby="reviews-title"
      aria-roledescription="carousel"
      data-bg="dark"
      className="bg-surface-inverse px-4 py-14 text-inverse md:px-8 lg:px-16 lg:pt-[120px] lg:pb-[140px]"
      onTouchStart={(e) => setTouchX(e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        if (touchX === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchX) - touchX;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        setTouchX(null);
      }}
    >
      <div className="mx-auto flex max-w-[1202px] flex-col gap-10 lg:flex-row lg:items-stretch lg:gap-[100px]">
        <Reveal className="relative mx-auto w-full max-w-[440px] shrink-0 lg:mx-0 lg:w-[440px]">
          <div className="bg-surface-page p-2.5" style={perforation}>
            <div className="border border-line-strong p-2">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={t.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: motion.duration.base, ease: motion.ease.out }}
                >
                  <Photo
                    src={t.image?.src}
                    alt={t.image?.alt ?? ""}
                    sizes="(min-width: 1024px) 384px, 90vw"
                    frameClassName="aspect-[384/484] w-full"
                  />
                </m.div>
              </AnimatePresence>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="absolute right-0 bottom-[-28px] flex h-[56px] -rotate-9 items-center gap-3 bg-surface-media px-6 text-heading lg:right-[-52px] lg:bottom-[-12px] lg:h-[70px] lg:gap-4 lg:px-7"
            style={ticket}
          >
            <span className="font-sans text-[11px] leading-[1.4] tracking-[0.14em] lg:text-[13px]">
              MADE TO ORDER
              <br />
              Nº {pad(i + 1).padStart(3, "0")} · {stampNo}
            </span>
            <Starburst size={16} />
          </div>
        </Reveal>

        <div className="flex flex-col justify-between gap-6 lg:w-[590px]">
          <RevealText id="reviews-title" className="type-display">
            Real homes
          </RevealText>
          <AnimatePresence mode="wait" initial={false}>
            <m.figure
              key={t.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: motion.duration.base, ease: motion.ease.out }}
              className="flex flex-col gap-5 lg:gap-7"
              aria-live="polite"
            >
              <blockquote className="type-quote">&ldquo;{t.quote}&rdquo;</blockquote>
              <Stars n={t.rating ?? 5} />
              <figcaption className="flex items-center gap-4">
                {t.avatar?.src ? (
                  <span className="relative size-[52px] shrink-0 overflow-hidden rounded-full border border-line-inverse">
                    <Image src={t.avatar.src} alt="" fill sizes="52px" className="object-cover" />
                  </span>
                ) : null}
                <span className="flex flex-col gap-1">
                  <span className="type-nav">{t.name}</span>
                  <span className="type-caption">
                    {[t.location, t.pieceLabel].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </figcaption>
            </m.figure>
          </AnimatePresence>
          <div className="flex items-center gap-5">
            <ArrowButton dir="prev" onClick={() => go(-1)} disabled={i === 0} />
            <ArrowButton dir="next" onClick={() => go(1)} disabled={i === count - 1} />
            <p className="type-caption tracking-[0.12em]">
              {pad(i + 1)} / {pad(count)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
