import { Fragment } from "react";
import { Marquee } from "@/components/motion/Marquee";

/**
 * Trust Band (Figma 274:1372). 72px terracotta band, Title phrases in ivory,
 * an 18px starburst after every phrase. Infinite CSS marquee (~30s loop),
 * pauses on hover; stops with reduced motion. The phrase list is read once by
 * screen readers (the duplicate track is aria-hidden).
 */
export function TrustBand({ phrases }: { phrases: string[] }) {
  // Repeat the set so one track is wider than the widest viewport.
  const set = [...phrases, ...phrases];
  return (
    <div className="flex h-[72px] items-center overflow-hidden bg-surface-warm text-inverse">
      <Marquee duration={30} label={phrases.join(", ")}>
        {set.map((p, i) => (
          <Fragment key={i}>
            <span className="shrink-0 type-title whitespace-nowrap">{p}</span>
            <Starburst />
          </Fragment>
        ))}
      </Marquee>
    </div>
  );
}

export function Starburst({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      aria-hidden="true"
      className="shrink-0"
      fill="currentColor"
    >
      <path d="M9 0l1.6 5.1L15.4 2.6 12.9 7.4 18 9l-5.1 1.6 2.5 4.8-4.8-2.5L9 18l-1.6-5.1-4.8 2.5 2.5-4.8L0 9l5.1-1.6L2.6 2.6l4.8 2.5z" />
    </svg>
  );
}
