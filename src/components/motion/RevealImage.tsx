"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { isInViewport } from "@/hooks/useInViewOnce";
import { motion } from "@/lib/tokens/motion";
import { cn } from "@/lib/cn";

type RevealImageProps = {
  children: ReactNode;
  /** "fade": fade up 24px. "clip": unmask with a clip-path from the bottom. */
  variant?: "fade" | "clip";
  className?: string;
  /** Position in a group, for a stagger (index × 80ms). */
  index?: number;
};

/**
 * Reveal on scroll, for images, text blocks and cards. The content is in the
 * server HTML and visible without JavaScript. On mount, anything below the fold
 * is hidden and revealed once it is well inside the viewport (its top past
 * 80% of the screen height); anything already on screen is left as it is, so
 * the first screen is never delayed. IntersectionObserver + CSS transitions
 * (no GSAP), so the trigger point stays correct while images above load.
 * Reduced motion: a plain fade, no movement or unmasking.
 */
export function RevealImage({
  children,
  variant = "fade",
  className,
  index = 0,
}: RevealImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || isInViewport(el)) return;
    // Hidden before first paint of this frame; the element is off-screen anyway.
    setState("hidden");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { rootMargin: motion.revealRootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // The observer watches the outer box: a fully clipped element counts as
    // not intersecting, so the clip variant would never reveal.
    <div ref={ref} className={cn(className)}>
      <div
        data-reveal-image={variant}
        data-state={state}
        style={
          index
            ? ({ transitionDelay: `${index * motion.cardStaggerMs}ms` } as CSSProperties)
            : undefined
        }
      >
        {children}
      </div>
    </div>
  );
}

/** Fade-up reveal for text blocks and cards (same behaviour as RevealImage). */
export function Reveal(props: Omit<RevealImageProps, "variant">) {
  return <RevealImage {...props} variant="fade" />;
}
