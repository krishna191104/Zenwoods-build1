"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery, FINE_POINTER } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";
import { motion } from "@/lib/tokens/motion";

const LETTERS = ["Z", "E", "N", "W", "O", "O", "D", "S"] as const;

/**
 * Footer wordmark with photo letters (Figma 271:1364, board 05 · 32).
 *
 * Fine pointer: hovering a letter cross-fades it to its photo (250ms).
 * Touch: plays once in view, each letter shows its photo for 600ms, 80ms
 * apart, left to right, then settles; tapping a letter replays it.
 * Reduced motion: no sequence, letters stay as type.
 *
 * The visible letters are aria-hidden; the accessible name is "Zenwoods".
 * Letters size to their glyphs; the type scales with the footer width
 * (about 202px at 1440, matching the 1307px Figma row).
 */
export function Wordmark({
  photos,
  tone = "inverse",
  reveal = false,
}: {
  photos: (string | null)[];
  /** "inverse" (ivory, footer) or "heading" (wine, Home hero). */
  tone?: "inverse" | "heading";
  /** Hero: the letters rise from a mask on first paint (pure CSS, no JS wait). */
  reveal?: boolean;
}) {
  const fine = useMediaQuery(FINE_POINTER);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState<Set<number>>(() => new Set());
  const timers = useRef<number[]>([]);

  const flash = (i: number, delay = 0) => {
    timers.current.push(
      window.setTimeout(() => setLit((s) => new Set(s).add(i)), delay),
      window.setTimeout(
        () =>
          setLit((s) => {
            const n = new Set(s);
            n.delete(i);
            return n;
          }),
        delay + motion.wordmark.perLetterMs,
      ),
    );
  };

  // Touch: play once when the wordmark scrolls into view.
  useEffect(() => {
    const el = ref.current;
    if (!el || fine || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        LETTERS.forEach((_, i) => flash(i, i * motion.wordmark.staggerMs));
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [fine, reduced]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Zenwoods"
      className="@container w-full select-none"
      data-reveal-priority={reveal ? "" : undefined}
    >
      <span className={cn("block", reveal && "zw-line-mask")}>
        <span className={cn("block", reveal && "zw-line-inner")}>
          <span className="flex w-full justify-center">
            {LETTERS.map((letter, i) => {
              const photo = reduced ? null : photos[i];
              const on = lit.has(i);
              return (
                <span
                  key={i}
                  aria-hidden="true"
                  className="group/letter relative flex items-center justify-center"
                  onClick={() => {
                    if (!fine && !reduced && photo) flash(i);
                  }}
                >
                  <span
                    className={cn(
                      "block font-serif text-[14.6cqw] leading-[0.95]",
                      tone === "inverse" ? "text-inverse" : "text-heading",
                      "transition-opacity duration-[250ms] ease-out",
                      photo && (on ? "opacity-0" : "pointer-fine:group-hover/letter:opacity-0"),
                    )}
                  >
                    {letter}
                  </span>
                  {photo ? (
                    <span
                      className={cn(
                        "absolute inset-0 overflow-hidden rounded-[6px] opacity-0 transition-opacity duration-[250ms] ease-out",
                        on ? "opacity-100" : "pointer-fine:group-hover/letter:opacity-100",
                      )}
                    >
                      <Image
                        src={photo}
                        alt=""
                        fill
                        sizes="15vw"
                        className="object-cover"
                        loading="lazy"
                      />
                    </span>
                  ) : null}
                </span>
              );
            })}
          </span>
        </span>
      </span>
    </div>
  );
}
