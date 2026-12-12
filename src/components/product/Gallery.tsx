"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import type { ImageRef } from "@/lib/content/types";
import { cn } from "@/lib/cn";
import { Lightbox } from "./Lightbox";

/**
 * Product gallery (desktop "Panel / Studio" 355:20402, mobile 417:890).
 *
 * Desktop: one horizontal strip of every photo, two on screen; each arrow
 * press slides the strip by one photo (wrapping at the ends). The options card
 * sits on top of the strip, on the right. A piece with one photo shows it full
 * width. Mobile: one photo at a time with swipe, snap and dots.
 * Tapping a photo opens the lightbox.
 */
export function Gallery({
  images,
  name,
  className,
}: {
  images: ImageRef[];
  name: string;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const many = images.length > 1;

  const slides = () => Array.from(track.current?.children ?? []) as HTMLElement[];
  /** Last index that can sit at the left edge (the strip shows two on desktop). */
  const lastStart = () => {
    const el = track.current;
    const all = slides();
    if (!el || !all.length) return 0;
    const max = el.scrollWidth - el.clientWidth;
    const i = all.findIndex((s) => s.offsetLeft - all[0]!.offsetLeft >= max - 2);
    return i === -1 ? all.length - 1 : i;
  };
  const scrollTo = (i: number) => {
    const el = track.current;
    const all = slides();
    if (!el || !all.length) return;
    const last = lastStart();
    const n = i < 0 ? last : i > last ? 0 : i;
    el.scrollTo({ left: all[n]!.offsetLeft - all[0]!.offsetLeft, behavior: "smooth" });
  };
  const onScroll = () => {
    const el = track.current;
    const all = slides();
    if (!el || !all.length) return;
    const x = el.scrollLeft + all[0]!.offsetLeft;
    let best = 0;
    all.forEach((s, i) => {
      if (Math.abs(s.offsetLeft - x) < Math.abs(all[best]!.offsetLeft - x)) best = i;
    });
    setIndex(best);
  };

  return (
    <div
      className={cn("relative overflow-hidden bg-surface-media lg:bg-transparent", className)}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${name} photos`}
    >
      <div
        ref={track}
        className="flex h-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto lg:gap-3"
        onScroll={onScroll}
      >
        {images.map((img, i) => (
          <button
            key={img.src}
            type="button"
            onClick={() => {
              setIndex(i);
              setOpen(true);
            }}
            aria-label={`Open photo ${i + 1} of ${images.length}: ${img.alt}`}
            className={cn(
              "relative h-full w-full shrink-0 cursor-zoom-in snap-start overflow-hidden bg-surface-media focus-visible:-outline-offset-4 lg:rounded-[14px]",
              many && "lg:w-[calc(50%-6px)]",
            )}
          >
            <Image
              src={img.src}
              alt=""
              fill
              priority={i === 0}
              sizes={many ? "(min-width: 1024px) 50vw, 100vw" : "100vw"}
              className="object-cover"
            />
          </button>
        ))}
      </div>

      <span className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-pill bg-surface-raised px-3 py-1.5 type-label text-heading lg:hidden">
        <Icon name="search" size={12} /> Tap to zoom
      </span>
      {many ? (
        <>
          <p
            className="pointer-events-none absolute top-4 right-4 rounded-pill bg-surface-raised px-3 py-1.5 type-caption text-heading lg:top-auto lg:right-auto lg:bottom-8 lg:left-[136px] lg:px-4 lg:py-2"
            aria-live="polite"
          >
            {index + 1} / {images.length}
          </p>
          <div className="absolute bottom-6 left-6 hidden gap-2 lg:flex">
            {[-1, 1].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => scrollTo(index + d)}
                aria-label={d < 0 ? "Previous photo" : "Next photo"}
                className="inline-flex size-12 items-center justify-center rounded-full border border-line-strong bg-surface-raised text-heading transition-colors duration-fast ease-out hover:bg-surface-inverse hover:text-inverse"
              >
                <Icon name={d < 0 ? "chevron-left" : "chevron-right"} size={22} />
              </button>
            ))}
          </div>
        </>
      ) : null}
      {many ? (
        <div
          className="absolute inset-x-0 -bottom-6 flex justify-center gap-1.5 lg:hidden"
          aria-hidden="true"
        >
          {images.map((_, i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 rounded-pill bg-heading transition-[width,opacity] duration-fast",
                i === index ? "w-6" : "w-1.5 opacity-60",
              )}
            />
          ))}
        </div>
      ) : null}

      <Lightbox
        images={images}
        index={index}
        onIndex={(i) => {
          setIndex(i);
          scrollTo(i);
        }}
        open={open}
        onClose={() => setOpen(false)}
        name={name}
      />
    </div>
  );
}
