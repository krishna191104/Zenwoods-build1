"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** Non-hook check, for effects and event handlers. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(QUERY).matches;
}

/**
 * Reduced-motion guard. True when the user asks for reduced motion.
 * On the server (and during hydration) it returns false; anything that
 * moves only starts after mount, so the guard is always applied in time.
 * With reduced motion: no reveals, marquee, stacking, smooth scroll or
 * letter sequence. Simple fades and colour changes stay.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false);
}
