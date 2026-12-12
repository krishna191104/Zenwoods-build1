"use client";

import {
  useEffect,
  useRef,
  type ElementType,
  type ReactNode,
  type ComponentPropsWithoutRef,
} from "react";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { isInViewport } from "@/hooks/useInViewOnce";
import { loadGsap } from "@/lib/gsap";
import { motion } from "@/lib/tokens/motion";
import { cn } from "@/lib/cn";

type RevealTextProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  className?: string;
  /**
   * Above-the-fold headlines (hero H1, hero wordmark). The reveal runs in pure
   * CSS from the first paint, so it never waits for JavaScript. Pass `lines`
   * to control the line breaks; otherwise the whole headline rises as one line.
   */
  priority?: boolean;
  /** Explicit lines for `priority` mode. Joined with spaces they must equal the text. */
  lines?: ReactNode[];
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;

/**
 * Headline text reveal: split by line, each line rises 100% from a mask with a
 * 60ms stagger, once, when its top passes 80% of the viewport height.
 *
 * - The full text is always in the server HTML (SEO); animation only reveals it.
 * - Headlines already on screen when the page hydrates are left alone (no flash);
 *   use `priority` for those.
 * - Reduced motion: no movement, the text is simply there.
 * - GSAP + SplitText are loaded lazily, only by pages that render this.
 */
export function RevealText<T extends ElementType = "h2">({
  as,
  children,
  className,
  priority = false,
  lines,
  ...rest
}: RevealTextProps<T>) {
  const Tag: ElementType = as ?? "h2";
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || priority || prefersReducedMotion() || isInViewport(el)) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void (async () => {
      const [{ gsap, SplitText }] = await Promise.all([loadGsap(), document.fonts.ready]);
      if (cancelled || !ref.current) return;
      const split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "zw-line",
      });
      // If it scrolled into view while GSAP loaded, leave it as it is.
      if (isInViewport(el) && el.getBoundingClientRect().top < window.innerHeight * 0.8) {
        split.revert();
        return;
      }
      gsap.set(split.lines, { yPercent: 100 });
      let tween: ReturnType<typeof gsap.to> | undefined;
      // IntersectionObserver (not ScrollTrigger) so the trigger point is always
      // measured live: images loading above can't make it fire early.
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          io.disconnect();
          tween = gsap.to(split.lines, {
            yPercent: 0,
            duration: motion.duration.reveal,
            ease: "zw-out",
            stagger: motion.lineStagger,
            // Return to natural text flow afterwards, so resizing re-wraps normally.
            onComplete: () => split.revert(),
          });
        },
        { rootMargin: motion.revealRootMargin },
      );
      io.observe(el);
      cleanup = () => {
        io.disconnect();
        tween?.kill();
        split.revert();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [priority]);

  if (priority) {
    const parts = lines && lines.length > 0 ? lines : [children];
    return (
      <Tag ref={ref} className={cn(className)} data-reveal-priority="" {...rest}>
        {parts.map((line, i) => (
          <span key={i} className="zw-line-mask" style={{ "--i": i } as React.CSSProperties}>
            <span className="zw-line-inner">{line}</span>
            {i < parts.length - 1 ? " " : null}
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag ref={ref} className={cn(className)} {...rest}>
      {children}
    </Tag>
  );
}
