"use client";

import { useEffect, useRef, useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/cn";

export type ProcessStep = {
  title: string;
  body: string;
  chips: string[];
  image?: { src: string; alt: string } | null;
};

/** Card colours per step (Figma 242:1725): wine, olive, terracotta, ivory/200. */
const tones = [
  {
    bg: "bg-surface-inverse",
    fg: "text-inverse",
    line: "border-line-inverse",
    num: "text-[var(--zw-ivory-300)]",
    chip: "inverse",
  },
  {
    bg: "bg-surface-accent",
    fg: "text-inverse",
    line: "border-line-inverse",
    num: "text-[var(--zw-ivory-300)]",
    chip: "inverse",
  },
  {
    bg: "bg-surface-warm",
    fg: "text-inverse",
    line: "border-line-inverse",
    num: "text-[var(--zw-ivory-200)]",
    chip: "inverse",
  },
  {
    bg: "bg-surface-alt",
    fg: "text-heading",
    line: "border-line-strong",
    num: "text-accent",
    chip: "default",
  },
] as const;

/**
 * Process Card / Stack (Figma 242:1725). Each card pins at
 * top: 120 + index × 56 so the 56px strips of earlier steps stay visible above
 * ("cards stick and stack"). The step index ("Step 2 of 4") in the sticky
 * counter updates as each card reaches its pin position.
 *
 * Desktop: strip + numeral/heading/body/chips beside a 560×427 photo, radius 24.
 * Mobile: same stack, single column (Mobile/H1 numeral, Mobile/H3 title, Body Small).
 * Reduced motion: no sticking; the cards are a plain list.
 */
export function ProcessStack({ steps, className }: { steps: ProcessStep[]; className?: string }) {
  const refs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = refs.current.filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      let current = 0;
      els.forEach((el, i) => {
        const pin = parseFloat(getComputedStyle(el).top) || 0;
        if (el.getBoundingClientRect().top <= pin + 1) current = i;
      });
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={cn("relative", className)}>
      <p className="sr-only" aria-live="polite">
        Step {active + 1} of {steps.length}
      </p>
      <ol className="flex flex-col gap-6 lg:gap-8">
        {steps.map((step, i) => {
          const t = tones[i % tones.length]!;
          const n = String(i + 1).padStart(2, "0");
          return (
            <li
              key={step.title}
              ref={(el) => {
                refs.current[i] = el;
              }}
              className={cn(
                "zw-stack-card flex flex-col gap-6 overflow-hidden rounded-[16px] px-5 pb-5 lg:gap-8 lg:rounded-[24px] lg:px-8 lg:pb-8",
                "[--stack-step:48px] [--stack-top:80px] lg:[--stack-step:56px] lg:[--stack-top:120px]",
                t.bg,
                t.fg,
              )}
              style={{ "--stack-i": i } as React.CSSProperties}
              aria-current={active === i ? "step" : undefined}
            >
              <div
                className={cn("flex h-12 items-center justify-between border-b lg:h-14", t.line)}
              >
                <span className="type-title whitespace-pre">{`${n}   ${step.title}`}</span>
                <span className="type-label">
                  Step {i + 1} of {steps.length}
                </span>
              </div>
              <div className="flex flex-col gap-6 lg:flex-row lg:gap-12">
                <div className="flex flex-1 flex-col justify-between gap-6 lg:gap-[100px]">
                  <span
                    aria-hidden="true"
                    className={cn("type-m-h1 lg:font-script lg:text-[96px] lg:leading-none", t.num)}
                  >
                    {n}
                  </span>
                  <div className="flex flex-col gap-[18px]">
                    <h3 className="type-m-h3 lg:type-d-h2">{step.title}</h3>
                    <p className="max-w-[480px] type-body-sm lg:type-body">{step.body}</p>
                    <ul className="flex flex-wrap gap-2">
                      {step.chips.map((c) => (
                        <li key={c}>
                          <Chip tone={t.chip}>{c}</Chip>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <Photo
                  src={step.image?.src}
                  alt={step.image?.alt ?? ""}
                  sizes="(min-width: 1024px) 560px, 100vw"
                  frameClassName="aspect-[560/427] w-full rounded-card-sm lg:w-[560px] lg:rounded-card"
                />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
