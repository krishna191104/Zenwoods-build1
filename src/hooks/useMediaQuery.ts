"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Subscribe to a media query. Returns `serverValue` during SSR and hydration. */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** Desktop pointer (mouse/trackpad). False on touch devices. */
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";
/** Desktop layout breakpoint (lg). */
export const DESKTOP = "(min-width: 1024px)";
