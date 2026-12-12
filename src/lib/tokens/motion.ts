/**
 * Motion tokens. Mirrors the CSS variables in src/styles/tokens.css
 * (--duration-*, --ease-*) so JS-driven animation (Motion, GSAP) uses
 * the same values as CSS transitions.
 */
export const duration = {
  /** Hover, colour changes */
  fast: 0.15,
  /** Sheets, drawer, header, fades, toasts */
  base: 0.24,
  /** Image zoom, image reveals */
  slow: 0.4,
  /** Headline text reveal */
  reveal: 0.7,
} as const;

/** Milliseconds, for timers and CSS-in-JS. */
export const durationMs = {
  fast: 150,
  base: 240,
  slow: 400,
  reveal: 700,
} as const;

export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const satisfies Record<string, [number, number, number, number]>;

/** CSS strings, e.g. for GSAP CustomEase or inline styles. */
export const easeCss = {
  out: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
} as const;

export const motion = {
  duration,
  durationMs,
  ease,
  easeCss,
  /** Stagger between split lines in a headline reveal. */
  lineStagger: 0.06,
  /** Image fade-up distance in px. */
  imageRise: 24,
  /** Card photo scale on hover. */
  cardZoom: 1.04,
  /**
   * Scroll reveals fire once an element's top passes 80% of the viewport
   * height, so the movement happens where it can be seen.
   */
  revealRootMargin: "0px 0px -20% 0px",
  /** Stagger between cards or blocks revealed together. */
  cardStaggerMs: 80,
  /** Footer wordmark letter sequence on touch. */
  wordmark: { perLetterMs: 600, staggerMs: 80 },
  /** Bag icon bump on add. */
  bagBump: { scale: [1, 1.15, 1], durationMs: 300 },
  /** Toast auto-dismiss. */
  toast: { defaultMs: 5000, withUndoMs: 6000 },
} as const;

export type Motion = typeof motion;
