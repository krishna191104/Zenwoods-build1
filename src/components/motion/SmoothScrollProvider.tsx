"use client";

import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import type Lenis from "lenis";
import { FINE_POINTER } from "@/hooks/useMediaQuery";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { gsapIfLoaded } from "@/lib/gsap";

type SmoothScroll = {
  /** Pause smooth scrolling (e.g. while a sheet or drawer is open). */
  stop: () => void;
  start: () => void;
  scrollTo: (target: number | string | HTMLElement) => void;
};

const SmoothScrollContext = createContext<SmoothScroll>({
  stop: () => {},
  start: () => {},
  scrollTo: (target) => {
    if (typeof target === "number") window.scrollTo({ top: target });
  },
});

export const useSmoothScroll = () => useContext(SmoothScrollContext);

/**
 * Gentle smooth scrolling with Lenis, desktop only.
 * Off on touch devices and when the user prefers reduced motion.
 * Lenis is loaded lazily, after hydration.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const fine = window.matchMedia(FINE_POINTER);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    let rafId = 0;
    let detachGsap: (() => void) | null = null;

    const attachGsap = () => {
      const pending = gsapIfLoaded();
      if (!pending || !lenisRef.current) return;
      void pending.then(({ ScrollTrigger }) => {
        const lenis = lenisRef.current;
        if (!lenis) return;
        const update = () => ScrollTrigger.update();
        lenis.on("scroll", update);
        detachGsap = () => lenis.off("scroll", update);
      });
    };

    const destroy = () => {
      cancelAnimationFrame(rafId);
      detachGsap?.();
      detachGsap = null;
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };

    const setup = async () => {
      destroy();
      if (!fine.matches || prefersReducedMotion()) return;
      const { default: LenisCtor } = await import("lenis");
      if (cancelled) return;
      const lenis = new LenisCtor({ lerp: 0.12, smoothWheel: true });
      lenisRef.current = lenis;
      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
      attachGsap();
    };

    void setup();
    const onChange = () => void setup();
    fine.addEventListener("change", onChange);
    reduce.addEventListener("change", onChange);
    window.addEventListener("zw:gsap-ready", attachGsap);
    return () => {
      cancelled = true;
      fine.removeEventListener("change", onChange);
      reduce.removeEventListener("change", onChange);
      window.removeEventListener("zw:gsap-ready", attachGsap);
      destroy();
    };
  }, []);

  const api = useMemo<SmoothScroll>(
    () => ({
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
      scrollTo: (target) => {
        if (lenisRef.current) lenisRef.current.scrollTo(target);
        else if (typeof target === "number") window.scrollTo({ top: target });
        else {
          const el = typeof target === "string" ? document.querySelector(target) : target;
          el?.scrollIntoView();
        }
      },
    }),
    [],
  );

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>;
}
