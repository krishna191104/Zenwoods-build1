import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type MarqueeProps = {
  children: ReactNode;
  /** Seconds for one full loop. */
  duration?: number;
  className?: string;
  /** Accessible label for the whole band (the duplicate copy is hidden). */
  label?: string;
  /** Space between items, and after the last so the loop is even (default 32px). */
  gapClassName?: string;
};

/**
 * Infinite CSS marquee. Pauses on hover and keyboard focus.
 * Reduced motion: the band stops and shows the first copy only.
 * Pure CSS (server component): no JavaScript.
 */
export function Marquee({
  children,
  duration = 40,
  className,
  label,
  gapClassName = "gap-8 pr-8",
}: MarqueeProps) {
  return (
    <div
      className={cn("zw-marquee group/marquee overflow-hidden", className)}
      role={label ? "region" : undefined}
      aria-label={label}
      style={{ "--marquee-duration": `${duration}s` } as React.CSSProperties}
    >
      <div className="zw-marquee-track flex w-max">
        <div className={cn("flex shrink-0 items-center", gapClassName)}>{children}</div>
        <div className={cn("flex shrink-0 items-center", gapClassName)} aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
